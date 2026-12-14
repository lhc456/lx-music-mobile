import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FlatList, Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Image from '@/components/common/Image'
import Text from '@/components/common/Text'
import { LIST_IDS } from '@/config/constant'
import { setNavActiveId } from '@/core/common'
import { getListMusics, setActiveList } from '@/core/list'
import { useI18n } from '@/lang'
import { useMyList } from '@/store/list/hook'
import ListNameEdit, { type ListNameEditType } from '../Mylist/MyList/ListNameEdit'
import { useMusicHubPalette } from '@/theme/musicHubPalette'

function PlaylistRow({ list, onPress }: { list: LX.List.MyListInfo, onPress: () => void }) {
  const palette = useMusicHubPalette()
  const t = useI18n()
  const [details, setDetails] = useState<{ cover?: string | null, count: number }>({ count: 0 })

  useEffect(() => {
    let mounted = true
    let request = 0
    const refresh = () => {
      const currentRequest = ++request
      void getListMusics(list.id).then(songs => {
        if (!mounted || currentRequest != request) return
        setDetails({ cover: songs[0]?.meta.picUrl, count: songs.length })
      }).catch(() => {})
    }
    const onUpdate = (ids: string[]) => {
      if (ids.includes(list.id)) refresh()
    }
    refresh()
    global.app_event.on('myListMusicUpdate', onUpdate)
    return () => {
      mounted = false
      global.app_event.off('myListMusicUpdate', onUpdate)
    }
  }, [list.id])

  return (
    <Pressable accessibilityRole="button" android_ripple={{ color: palette.tint }} onPress={onPress} style={styles.row}>
      {details.cover
        ? <Image url={details.cover} style={styles.cover} />
        : <View style={[styles.cover, styles.coverBlank, { backgroundColor: palette.tint }]}>
            <Icon name={list.id == LIST_IDS.LOVE ? 'love' : 'album'} color={palette.accent} size={20} />
          </View>}
      <View style={styles.rowText}>
        <Text color={palette.text} size={16} numberOfLines={1}>{list.name}</Text>
        <Text color={palette.muted} size={13}>{t('hub_song_count', { count: details.count })}</Text>
      </View>
      <Icon name="chevron-right" size={12} color={palette.muted} />
    </Pressable>
  )
}

const tabs = ['hub_personal', 'hub_collected'] as const

export default function Library({ header }: { header?: ReactNode }) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const lists = useMyList()
  const [tab, setTab] = useState<typeof tabs[number]>('hub_personal')
  const create = useRef<ListNameEditType>(null)
  const visible = lists.filter(list => {
    const collected = 'sourceListId' in list && !!list.sourceListId
    return tab == 'hub_collected' ? collected : !collected
  }).sort((a, b) => Number(b.id == LIST_IDS.LOVE) - Number(a.id == LIST_IDS.LOVE))

  const openList = (id: string) => {
    setActiveList(id)
    setNavActiveId('nav_love')
  }

  return (
    <>
      <FlatList
        style={{ backgroundColor: palette.background }}
        contentContainerStyle={styles.content}
        data={visible}
        keyExtractor={item => item.id}
        ListHeaderComponent={(
          <>
            {header}
            <View style={styles.toolbar}>
              <View style={styles.tabs} accessibilityRole="tablist">
                {tabs.map(item => (
                  <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: item == tab }}
                    style={[styles.tab, { borderBottomColor: item == tab ? palette.primary : 'transparent' }]}
                    onPress={() => { setTab(item) }}>
                    <Text size={16} color={item == tab ? palette.accent : palette.muted} style={item == tab && styles.selected}>
                      {t(item)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t('list_create')} style={styles.toolButton}
                onPress={() => { setTab('hub_personal'); create.current?.showCreate(0) }}>
                <Icon name="add-music" color={palette.text} size={19} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t('hub_manage')} style={styles.toolButton}
                onPress={() => { setNavActiveId('nav_love') }}>
                <Icon name="dots-vertical" color={palette.text} size={19} />
              </Pressable>
            </View>
          </>
        )}
        ListEmptyComponent={<Text color={palette.muted} size={14} style={styles.empty}>{t('hub_no_collections')}</Text>}
        renderItem={({ item }) => <PlaylistRow list={item} onPress={() => { openList(item.id) }} />}
      />
      <ListNameEdit ref={create} />
    </>
  )
}

const styles = StyleSheet.create({
  content: { paddingBottom: 20 },
  toolbar: { marginHorizontal: 16, minHeight: 49, flexDirection: 'row', alignItems: 'center' },
  tabs: { flex: 1, flexDirection: 'row', gap: 14 },
  tab: { minWidth: 48, paddingHorizontal: 5, minHeight: 46, justifyContent: 'center', borderBottomWidth: 2 },
  selected: { fontWeight: '700' },
  toolButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row: { minHeight: 72, flexDirection: 'row', gap: 13, paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center' },
  rowText: { flex: 1, gap: 3 },
  cover: { width: 49, height: 49, borderRadius: 10 },
  coverBlank: { alignItems: 'center', justifyContent: 'center' },
  empty: { marginHorizontal: 18, marginTop: 16 },
})
