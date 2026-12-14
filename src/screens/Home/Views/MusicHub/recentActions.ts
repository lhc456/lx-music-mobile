import { LIST_IDS } from '@/config/constant'
import { setTempList } from '@/core/list'
import { playList } from '@/core/player/player'
import { type RecentTrack } from '@/core/player/recentHistory'
import { toast } from '@/utils/tools'

let starting = false

export const playRecentTracks = async(tracks: RecentTrack[], index = 0) => {
  if (starting || !tracks[index]) return
  starting = true
  try {
    await setTempList('recent-playback', tracks.map(track => track.music))
    await playList(LIST_IDS.TEMP, index)
  } catch {
    toast(global.i18n.t('recent_play_error'))
  } finally {
    // The guard above keeps every other call from changing the lock.
    // eslint-disable-next-line require-atomic-updates
    starting = false
  }
}
