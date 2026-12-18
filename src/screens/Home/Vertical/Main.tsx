import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactElement } from 'react'
import { StyleSheet, View } from 'react-native'
import PagerView, { type PageScrollStateChangedNativeEvent, type PagerViewOnPageSelectedEvent } from 'react-native-pager-view'
import { NAV_MENUS, type NAV_ID_Type } from '@/config/constant'
import { setNavActiveId } from '@/core/common'
import commonState from '@/store/common/state'
import { useSettingValue } from '@/store/setting/hook'
import Search from '../Views/Search'
import SongList from '../Views/SongList'
import Mylist from '../Views/Mylist'
import Setting from '../Views/Setting'
import Discover from '../Views/MusicHub/Discover'
import Recent from '../Views/MusicHub/Recent'
import Local from '../Views/MusicHub/Local'
import Sources from '../Views/MusicHub/Sources'
import Charts, { ChartTracks } from '../Views/MusicHub/Charts'

const pages: Record<NAV_ID_Type, ReactElement> = {
  nav_discover: <Discover />,
  nav_search: <Search focusOnEntry />,
  nav_songlist: <SongList />,
  nav_top: <Charts />,
  nav_top_detail: <ChartTracks />,
  nav_library: <Discover showPicks={false} />,
  nav_love: <Mylist />,
  nav_recent: <Recent />,
  nav_local: <Local />,
  nav_sources: <Sources />,
  nav_setting: <Setting />,
}
const pageIds: NAV_ID_Type[] = NAV_MENUS.map(({ id }) => id)
pageIds.splice(pageIds.indexOf('nav_top') + 1, 0, 'nav_top_detail')
const refreshKeys: ReadonlyArray<keyof LX.AppSetting> = ['list.isShowAlbumName', 'list.isShowInterval', 'theme.fontShadow']

const CachedPage = ({ id }: { id: NAV_ID_Type }) => {
  const [loaded, setLoaded] = useState(commonState.navActiveId == id)

  useEffect(() => {
    const handleNav = (activeId: NAV_ID_Type) => {
      if (activeId == id) setLoaded(true)
    }
    const handleAppearance = () => {
      if (commonState.navActiveId == 'nav_setting' && id != 'nav_setting') setLoaded(false)
    }
    const handleConfig = (keys: Array<keyof LX.AppSetting>) => {
      if (keys.some(key => refreshKeys.includes(key))) handleAppearance()
    }
    global.state_event.on('navActiveIdUpdated', handleNav)
    global.state_event.on('themeUpdated', handleAppearance)
    global.state_event.on('languageChanged', handleAppearance)
    global.state_event.on('configUpdated', handleConfig)

    return () => {
      global.state_event.off('navActiveIdUpdated', handleNav)
      global.state_event.off('themeUpdated', handleAppearance)
      global.state_event.off('languageChanged', handleAppearance)
      global.state_event.off('configUpdated', handleConfig)
    }
  }, [id])

  return loaded ? pages[id] : null
}

export default function Main() {
  const pager = useRef<ComponentRef<typeof PagerView>>(null)
  const initialPage = useRef(Math.max(0, pageIds.indexOf(commonState.navActiveId)))
  const currentPage = useRef(initialPage.current)
  const requestedPage = useRef<number | null>(null)
  const scrollEnabled = useSettingValue('common.homePageScroll')

  const onPageSelected = useCallback(({ nativeEvent }: PagerViewOnPageSelectedEvent) => {
    currentPage.current = nativeEvent.position
    if (requestedPage.current != null) {
      if (requestedPage.current == nativeEvent.position) requestedPage.current = null
      return
    }
    const id = pageIds[nativeEvent.position]
    if (id) setNavActiveId(id)
  }, [])

  const onPageScrollStateChanged = useCallback(({ nativeEvent }: PageScrollStateChangedNativeEvent) => {
    global.lx.homePagerIdle = nativeEvent.pageScrollState == 'idle'
    if (nativeEvent.pageScrollState == 'dragging') requestedPage.current = null
  }, [])

  useEffect(() => {
    const handleNav = (id: NAV_ID_Type) => {
      const page = pageIds.indexOf(id)
      if (page < 0 || (page == currentPage.current && requestedPage.current == null)) return
      requestedPage.current = page
      pager.current?.setPageWithoutAnimation(page)
    }
    global.state_event.on('navActiveIdUpdated', handleNav)
    handleNav(commonState.navActiveId)
    return () => {
      global.state_event.off('navActiveIdUpdated', handleNav)
      global.lx.homePagerIdle = true
    }
  }, [])

  return (
    <PagerView ref={pager} style={styles.pager} initialPage={initialPage.current} offscreenPageLimit={1}
      scrollEnabled={scrollEnabled} onPageSelected={onPageSelected} onPageScrollStateChanged={onPageScrollStateChanged}>
      {pageIds.map(id => (
        <View key={id} collapsable={false}>
          <CachedPage id={id} />
        </View>
      ))}
    </PagerView>
  )
}

const styles = StyleSheet.create({ pager: { flex: 1, overflow: 'hidden' } })
