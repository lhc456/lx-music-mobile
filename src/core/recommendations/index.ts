import { LIST_IDS } from '@/config/constant'
import { hasDislike } from '@/core/dislikeList'
import { getListMusics } from '@/core/list'
import { getHistory } from '@/core/player/recentHistory'
import { getData, saveData } from '@/plugins/storage'
import listState from '@/store/list/state'
import type { ListInfoItem } from '@/store/songlist/state'
import { toNewMusicInfo } from '@/utils'
import sdk from '@/utils/musicSdk'
import { buildProfile, type Candidate, listKey, rank, tieBreak } from './ranking'

const SAMPLE_SIZE = 60
const GROUP_SIZE = 18
const CACHE = '@discover_recommendations_v1'
export const localDay = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
export interface Recommendations extends ReturnType<typeof rank> {
  day: string
  personalized: boolean
}

export const readCache = async() => {
  const saved = await getData<Recommendations>(CACHE).catch(() => null)
  return saved?.day && Array.isArray(saved.daily) && Array.isArray(saved.playlists) ? saved : null
}

// A slow or unavailable provider must not prevent the others from returning results.
const limited = async<T>(request: () => Promise<T[]>) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      request(),
      new Promise<T[]>(resolve => { timer = setTimeout(() => { resolve([]) }, 5000) }),
    ])
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

const sources = ['wy', 'kw'] as const
type Source = typeof sources[number]

const fetchGroup = async(source: Source, day: string, artist?: string) => {
  // The SDK keeps cancellation handles on "this". Isolate background requests from browsing.
  const api = { ...sdk[source].songList, _requestObj_list: null }
  const items = await limited<ListInfoItem>(async() => {
    const response = artist
      ? await api.search(artist, 1, 12)
      : await api.getList('hot', '', 1)
    return response.list.filter((item: ListInfoItem) => item?.id && item.name && item.source == source)
  })
  return items.slice(0, artist ? 8 : GROUP_SIZE).map((info): Candidate => ({
    info: { ...info, id: String(info.id) }, artist, tracks: [],
  })).sort((a, b) => tieBreak(day + listKey(b.info)) - tieBreak(day + listKey(a.info)))
}

const sample = async({ info }: Candidate) => limited<LX.Music.MusicInfoOnline>(async() => {
  const api = { ...sdk[info.source as Source].songList, limit_song: SAMPLE_SIZE, cookie: '' }
  const result = await api.getListDetail(info.id, 1)
  return result.list.slice(0, SAMPLE_SIZE).map(toNewMusicInfo).filter((song: LX.Music.MusicInfo) =>
    song.name && song.source != 'local' && song.meta.songId != null)
})

const generate = async(day: string): Promise<Recommendations> => {
  const favorites = await getListMusics(LIST_IDS.LOVE)
  const profile = buildProfile(favorites.filter(song => !hasDislike(song)), getHistory().filter(entry => !hasDislike(entry.music)), Date.now())
  // Only the artist names are searched. Local file metadata and listening records stay on device.
  const groups = await Promise.all([
    ...profile.searches.map(async artist => fetchGroup('wy', day, artist)),
    ...sources.map(async source => fetchGroup(source, day)),
  ])
  const seen = new Set(listState.userList.map(item => `${item.source ?? ''}__${item.sourceListId ?? ''}`))
  const candidates: Candidate[] = []
  // Interleave groups so a single artist or provider cannot consume the entire sample.
  for (let i = 0; i < GROUP_SIZE; i++) {
    for (const group of groups) {
      const item = group[i]
      if (!item || seen.has(listKey(item.info))) continue
      seen.add(listKey(item.info))
      candidates.push(item)
    }
  }
  if (!candidates.length) throw new Error('No playlists available')
  const failed = new Set<Candidate>()
  const queue = candidates.slice(0, 8)
  const worker = async() => {
    while (queue.length) {
      const candidate = queue.shift()!
      candidate.tracks = await sample(candidate)
      if (!candidate.tracks.length) failed.add(candidate)
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()])
  const working = new Set(candidates.filter(item => item.tracks.length).map(item => item.info.source))
  const eligible = candidates.filter(item => !failed.has(item) && (!working.size || working.has(item.info.source)))
  const result = rank(profile, eligible, day, hasDislike)
  if (!result.playlists.length) throw new Error('No playlists available')
  const recommendations = { ...result, day, personalized: profile.top.length > 0 }
  if (result.daily.length && localDay() == day) await saveData(CACHE, recommendations).catch(() => {})
  return recommendations
}

let pending: { day: string, task: Promise<Recommendations> } | undefined
export const refreshRecommendations = async() => {
  const day = localDay()
  if (pending?.day != day) {
    pending = {
      day,
      task: generate(day).finally(() => {
        if (pending?.day == day) pending = undefined
      }),
    }
  }
  return pending.task
}
