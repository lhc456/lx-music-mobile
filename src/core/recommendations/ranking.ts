import type { RecentTrack } from '../player/recentHistory'
import type { ListInfoItem } from '@/store/songlist/state'

type Song = LX.Music.MusicInfo
type Track = LX.Music.MusicInfoOnline

export interface Candidate {
  info: ListInfoItem
  tracks: Track[]
  // Search matches, unlike popular playlists, have a known artist even before sampling.
  artist?: string
}

const normalize = (text: string) => (text || '').toLowerCase().replace(/\s+/g, '')
const artists = (song: Song) => (song.singer || '').split(/[、,，;；&/|]/).map(s => s.trim()).filter(Boolean)
export const songKey = (song: Song) => normalize(song.name) + '|' + artists(song).map(normalize).sort().join(',')
export const listKey = (info: ListInfoItem) => `${info.source}__${info.id}`

// Stable within a local calendar day, independent of network completion order.
export const tieBreak = (seed: string) => {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619)
  hash ^= hash >>> 16
  return (Math.imul(hash, 2246822507) >>> 0) / 4294967296
}

export const buildProfile = (favorites: Song[], history: RecentTrack[], now: number) => {
  const liked = new Set(favorites.map(songKey))
  const recent = new Set<string>()
  const weights = new Map<string, number>()
  const queries = new Map<string, string>()
  const add = (song: Song, weight: number) => {
    for (const name of artists(song)) {
      const key = normalize(name)
      if (!key || /^(未知歌手|群星|unknown|variousartists)$/.test(key)) continue
      weights.set(key, (weights.get(key) ?? 0) + weight)
      if (song.source != 'local' && name.length <= 60) queries.set(key, name)
    }
  }
  for (const song of favorites) add(song, 5)
  for (const entry of history) {
    const ageDays = Math.max(0, now - entry.playedAt) / 86400000
    if (ageDays < 7) recent.add(songKey(entry.music))
    const interest = (entry.plays ?? 1) + 2 * (entry.completed ?? 0) - 4 * (entry.skipped ?? 0)
    add(entry.music, Math.min(10, Math.max(-6, interest)) / (1 + ageDays / 7))
  }
  const top = [...weights].filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1])
  const searches = top.flatMap(([key]) => queries.has(key) ? [queries.get(key)!] : []).slice(0, 2)
  return { liked, recent, weights, searches, top: top.slice(0, 10).map(([key]) => key) }
}

export const rank = (profile: ReturnType<typeof buildProfile>, candidates: Candidate[], day: string, blocked: (song: Track) => boolean) => {
  const songs = new Map<string, { song: Track, artist: string, score: number, familiar: boolean, related: boolean }>()
  const lists = candidates.map(({ info, tracks, artist }) => {
    const title = normalize(info.name)
    const match = artist ? normalize(artist) : profile.top.find(key => title.includes(key))
    const unique = new Map(tracks.map(track => [songKey(track), track]))
    let hits = 0
    let affinity = 0
    const available = []
    for (const [key, song] of unique) {
      if (blocked(song)) continue
      if (profile.liked.has(key)) {
        hits++
        continue
      }
      const names = artists(song).map(normalize)
      const weight = names.reduce((sum, name) => sum + (profile.weights.get(name) ?? 0), 0)
      affinity += Math.sign(weight)
      if (weight < 0 || profile.recent.has(key)) continue
      available.push({ key, song, weight, artist: names[0] ?? key })
    }
    const relevance = (match ? 2 : 0) + (hits * 4 + affinity) / Math.sqrt(unique.size || 1)
    // One vote per playlist. Overlap with favorites lends weight to its other songs.
    for (const { key, song, weight, artist } of available) {
      const entry = songs.get(key) ?? { song, artist, score: Math.log2(1 + weight) + tieBreak(day + key), familiar: weight > 0, related: false }
      entry.score += 1 + Math.min(4, Math.max(0, relevance))
      if (weight > 0 || relevance > 0) entry.related = true
      songs.set(key, entry)
    }
    return { info, match, score: relevance + tieBreak(day + listKey(info)) }
  })

  const ordered = [...songs.values()].sort((a, b) => b.score - a.score)
  const daily: Track[] = []
  const counts = new Map<string, number>()
  const ids = new Set<string>()
  const take = (items: typeof ordered, limit: number, artistLimit: number) => {
    for (const { song, artist } of items) {
      if (daily.length >= limit) break
      const count = counts.get(artist) ?? 0
      if (count >= artistLimit || ids.has(song.id)) continue
      daily.push(song)
      ids.add(song.id)
      counts.set(artist, count + 1)
    }
  }
  // Target 70% familiar artists, 20% neighbors and 10% exploration. Backfill sparse buckets.
  take(ordered.filter(item => item.familiar), 21, 3)
  take(ordered.filter(item => item.related && !item.familiar), daily.length + 6, 3)
  take(ordered.filter(item => !item.related), Math.min(30, daily.length + 3), 3)
  take(ordered, 30, 3)
  take(ordered, 30, 30)
  // Spread artist-specific lists across pages of three, even with one dominant artist.
  const remaining = lists.sort((a, b) => b.score - a.score)
  const playlists: ListInfoItem[] = []
  const shown = new Set<string>()
  while (remaining.length && playlists.length < 12) {
    if (playlists.length % 3 == 0) shown.clear()
    const index = remaining.findIndex(item => !item.match || !shown.has(item.match))
    const [item] = remaining.splice(Math.max(index, 0), 1)
    playlists.push(item.info)
    if (item.match) shown.add(item.match)
  }
  return { daily, playlists }
}
