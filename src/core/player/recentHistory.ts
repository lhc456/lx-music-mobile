import { useSyncExternalStore } from 'react'
import { stat } from 'react-native-fs'
import { getData, saveData } from '@/plugins/storage'
import { externalStorageDirectoryPath } from '@/utils/fs'

export interface RecentTrack {
  key: string
  music: LX.Music.MusicInfo
  artwork: string | null
  playedAt: number
}

const HISTORY_KEY = '@recent_playback_v1'
const HISTORY_LIMIT = 100

let history: RecentTrack[] = []
let lastTrackId: string | null = null
let pendingUpdate = Promise.resolve()
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

const getHistory = () => history

export const useRecentTracks = () => useSyncExternalStore(subscribe, getHistory)

const replaceHistory = (tracks: RecentTrack[]) => {
  history = tracks
  for (const listener of listeners) listener()
}

const updateHistory = (update: () => RecentTrack[] | null | Promise<RecentTrack[] | null>) => {
  pendingUpdate = pendingUpdate.then(async() => {
    const tracks = await update()
    if (!tracks) return
    replaceHistory(tracks)
    await saveData(HISTORY_KEY, tracks)
  }).catch((error: unknown) => {
    console.warn('Unable to save recent playback', error)
  })
}

const getTrackKey = async(music: LX.Music.MusicInfo) => {
  if (music.source != 'local') return music.id

  let path = music.meta.filePath
  if (path.startsWith('content://')) {
    const file = await stat(path).catch(() => null)
    path = file?.originalFilepath ?? path
  }
  path = path.replace(/^file:\/\//, '').replace(/^\/sdcard(?=\/)/, externalStorageDirectoryPath)
  return `local:${path}`
}

export const loadRecentHistory = async() => {
  try {
    const saved = await getData<RecentTrack[]>(HISTORY_KEY)
    if (!Array.isArray(saved)) return
    const valid = saved.filter(track => track?.music?.id && track.music.meta && Number.isFinite(track.playedAt))
    const tracks = await Promise.all(valid.slice(0, HISTORY_LIMIT).map(async track => ({
      ...track,
      key: track.key ?? await getTrackKey(track.music),
    })))
    const seen = new Set<string>()
    replaceHistory(tracks.filter(track => {
      if (seen.has(track.key)) return false
      seen.add(track.key)
      return true
    }))
  } catch (error) {
    console.warn('Unable to load recent playback', error)
  }
}

export const recordRecentPlayback = (trackId: string, item: LX.Player.PlayMusic, artwork: string | null) => {
  if (lastTrackId == trackId) return
  lastTrackId = trackId

  const music = 'progress' in item ? item.metadata.musicInfo : item
  const playedAt = Date.now()
  updateHistory(async() => {
    const key = await getTrackKey(music)
    const existing = history.find(track => track.key == key)
    return [
      { key, music, artwork: artwork ?? existing?.artwork ?? null, playedAt },
      ...history.filter(track => track.key != key).slice(0, HISTORY_LIMIT - 1),
    ]
  })
}

export const updateRecentArtwork = (musicId: string | null, artwork: string | null) => {
  if (!artwork) return
  updateHistory(() => {
    const latest = history[0]
    if (!latest || latest.music.id != musicId || latest.artwork == artwork) return null
    return [{ ...latest, artwork }, ...history.slice(1)]
  })
}

export const clearRecentHistory = () => { updateHistory(() => []) }
