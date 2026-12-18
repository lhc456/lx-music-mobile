import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppState } from 'react-native'
import { LIST_IDS } from '@/config/constant'
import { hasDislike } from '@/core/dislikeList'
import { getListMusics } from '@/core/list'
import { localDay, readCache, refreshRecommendations, type Recommendations } from '@/core/recommendations'
import { listKey, songKey } from '@/core/recommendations/ranking'
import { event } from '@/store/dislikeList/event'
import { useMyList } from '@/store/list/hook'

export default function usePicks() {
  const lists = useMyList()
  const [day, setDay] = useState(() => localDay())
  const [data, setData] = useState<Recommendations | null>(null)
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState(false)
  const [version, setVersion] = useState(0)
  const [excluded, setExcluded] = useState(new Set<string>())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const checkDay = () => {
      clearTimeout(timer)
      const now = new Date()
      setDay(localDay(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(checkDay, midnight.getTime() - now.getTime() + 100)
    }
    checkDay()
    const subscription = AppState.addEventListener('change', state => {
      if (state == 'active') checkDay()
    })
    return () => {
      clearTimeout(timer)
      subscription.remove()
    }
  }, [])

  useEffect(() => {
    let current = true
    const update = async() => {
      setBusy(true)
      setFailed(false)
      const saved = await readCache()
      if (!current) return
      if (saved) setData(saved)
      if (saved?.day != day || version) {
        try {
          const result = await refreshRecommendations()
          if (!current) return
          if (!result.daily.length && saved?.daily.length) setFailed(true)
          else setData(result)
        } catch {
          if (current) setFailed(true)
        }
      }
      if (current) setBusy(false)
    }
    void update()
    return () => { current = false }
  }, [day, version])

  useEffect(() => {
    let sequence = 0
    const sync = () => {
      const id = ++sequence
      void getListMusics(LIST_IDS.LOVE).then(items => {
        if (sequence == id) setExcluded(new Set(items.map(songKey)))
      }).catch(() => {})
    }
    const onChange = (ids: string[]) => { if (ids.includes(LIST_IDS.LOVE)) sync() }
    sync()
    event.on('dislike_changed', sync)
    global.app_event.on('myListMusicUpdate', onChange)
    return () => {
      sequence++
      event.off('dislike_changed', sync)
      global.app_event.off('myListMusicUpdate', onChange)
    }
  }, [])

  const daily = useMemo(() => data?.daily.filter(song => !excluded.has(songKey(song)) && !hasDislike(song)) ?? [], [data, excluded])
  const playlists = useMemo(() => {
    const saved = new Set(lists.flatMap(item => 'sourceListId' in item ? [`${item.source ?? ''}__${item.sourceListId ?? ''}`] : []))
    return data?.playlists.filter(item => !saved.has(listKey(item))) ?? []
  }, [data, lists])
  const refresh = useCallback(() => { if (!busy) setVersion(value => value + 1) }, [busy])
  return { data, daily, playlists, busy, failed, refresh }
}
