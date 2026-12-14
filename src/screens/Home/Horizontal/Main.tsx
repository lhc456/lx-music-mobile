import { useEffect, useMemo, useState } from 'react'
import Search from '../Views/Search'
import SongList from '../Views/SongList'
import Mylist from '../Views/Mylist'
import Leaderboard from '../Views/Leaderboard'
import Setting from '../Views/Setting'
import Discover from '../Views/MusicHub/Discover'
import Library from '../Views/MusicHub/Library'
import Recent from '../Views/MusicHub/Recent'
import Local from '../Views/MusicHub/Local'
import Sources from '../Views/MusicHub/Sources'
import commonState, { type InitState as CommonState } from '@/store/common/state'


const Main = () => {
  const [id, setId] = useState(commonState.navActiveId)

  useEffect(() => {
    const handleUpdate = (id: CommonState['navActiveId']) => {
      requestAnimationFrame(() => {
        setId(id)
      })
    }
    global.state_event.on('navActiveIdUpdated', handleUpdate)
    return () => {
      global.state_event.off('navActiveIdUpdated', handleUpdate)
    }
  }, [])

  const component = useMemo(() => {
    switch (id) {
      case 'nav_discover': return <Discover />
      case 'nav_songlist': return <SongList />
      case 'nav_top':
      case 'nav_top_detail': return <Leaderboard />
      case 'nav_love': return <Mylist />
      case 'nav_library': return <Library />
      case 'nav_recent': return <Recent />
      case 'nav_local': return <Local />
      case 'nav_sources': return <Sources />
      case 'nav_setting': return <Setting />
      case 'nav_search':
      default: return <Search />
    }
  }, [id])

  return component
}


export default Main

