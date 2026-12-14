import { useEffect, useRef, useState } from 'react'
import { FlatList, Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import PlayAllBar from '@/components/player/PlayAllBar'
import { LIST_IDS } from '@/config/constant'
import { getListMusics, setTempList } from '@/core/list'
import { playList } from '@/core/player/player'
import { useI18n } from '@/lang'
import { useMyList } from '@/store/list/hook'
import listState from '@/store/list/state'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { toast } from '@/utils/tools'
import ListImportExport, { type ListImportExportType } from '../Mylist/MyList/ListImportExport'

export default function Local() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const lists = useMyList()
  const importRef = useRef<ListImportExportType>(null)
  const [tracks, setTracks] = useState<LX.Music.MusicInfoLocal[]>([])
  const starting = useRef(false)

  useEffect(() => {
    let active = true
    let request = 0
    const load = () => {
      const currentRequest = ++request
      void Promise.all(lists.map(async list => getListMusics(list.id))).then(results => {
        if (!active || request != currentRequest) return
        const local = new Map<string, LX.Music.MusicInfoLocal>()
        for (const music of results.flat()) {
          if (music.source == 'local' && !local.has(music.meta.filePath)) local.set(music.meta.filePath, music)
        }
        setTracks([...local.values()])
      }).catch(() => {})
    }
    load()
    global.app_event.on('myListMusicUpdate', load)
    return () => {
      active = false
      global.app_event.off('myListMusicUpdate', load)
    }
  }, [lists])

  const play = async(index: number) => {
    if (starting.current || !tracks[index]) return
    starting.current = true
    try {
      await setTempList('local-library', [...tracks])
      await playList(LIST_IDS.TEMP, index)
    } catch {
      toast(t('play_all_error'))
    } finally {
      starting.current = false
    }
  }

  return (
    <>
      <FlatList style={{ backgroundColor: palette.background }} data={tracks} keyExtractor={item => item.id}
        ListHeaderComponent={(
          <PlayAllBar count={tracks.length} onPress={async() => { await play(0) }}>
            <Pressable accessibilityRole="button" style={styles.importButton}
              onPress={() => { importRef.current?.selectFile(listState.defaultList, 0) }}>
              <Icon name="add_folder" size={16} color={palette.accent} />
              <Text size={14} color={palette.accent}>{t('hub_add_folder')}</Text>
            </Pressable>
          </PlayAllBar>
        )}
        ListEmptyComponent={(
          <Text style={styles.empty} color={palette.muted} size={14}>{t('hub_local_empty')}</Text>
        )}
        renderItem={({ item, index }) => (
          <Pressable accessibilityRole="button" android_ripple={{ color: palette.tint }}
            style={[styles.row, { borderBottomColor: palette.border }]} onPress={() => { void play(index) }}>
            <View style={styles.info}>
              <Text size={16} color={palette.text} numberOfLines={1}>{item.name}</Text>
              <Text size={13} color={palette.muted} numberOfLines={1}>{item.singer || item.meta.albumName}</Text>
            </View>
            <Text size={12} color={palette.muted}>{item.interval}</Text>
          </Pressable>
        )}
      />
      <ListImportExport ref={importRef} />
    </>
  )
}

const styles = StyleSheet.create({
  importButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  empty: { marginHorizontal: 18, marginTop: 22 },
  row: { minHeight: 62, paddingHorizontal: 15, paddingVertical: 7, gap: 8, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  info: { flex: 1, gap: 3 },
})
