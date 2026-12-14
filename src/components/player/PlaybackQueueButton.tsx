import { useEffect, useState } from 'react'
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { getList } from '@/core/player/playInfo'
import { playListById, playNext, togglePlay } from '@/core/player/player'
import { addTempPlayList, removeTempPlayList } from '@/core/player/tempPlayList'
import { useI18n } from '@/lang'
import { usePlayInfo, usePlayMusicInfo } from '@/store/player/hook'
import playerState from '@/store/player/state'
import { useMusicHubPalette } from '@/theme/musicHubPalette'

interface Row { item: LX.Player.PlayMusic, pending?: number, key: string }

function PlaybackQueue({ close }: { close: () => void }) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const { playerListId } = usePlayInfo()
  const { musicInfo } = usePlayMusicInfo()
  const [, refresh] = useState(0)
  const pending = playerState.tempPlayList
  const main = getList(playerListId)
  const rows: Row[] = [
    ...pending.map((entry, index) => ({ item: entry.musicInfo, pending: index, key: `later-${index}-${entry.musicInfo.id}` })),
    ...main.map(item => ({ item, key: item.id })),
  ]
  if (musicInfo && !main.some(track => track.id == musicInfo.id)) {
    rows.unshift({ item: musicInfo, key: `current-${musicInfo.id}` })
  }

  useEffect(() => {
    const update = () => { refresh(value => value + 1) }
    global.app_event.on('myListMusicUpdate', update)
    global.state_event.on('playTempPlayListChanged', update)
    return () => {
      global.app_event.off('myListMusicUpdate', update)
      global.state_event.off('playTempPlayListChanged', update)
    }
  }, [])

  const select = (row: Row) => {
    if (row.pending != null) {
      const entry = playerState.tempPlayList[row.pending]
      if (!entry || entry.musicInfo.id != row.item.id) return
      removeTempPlayList(row.pending)
      addTempPlayList([{ listId: entry.listId, musicInfo: entry.musicInfo, isTop: true }])
      if (musicInfo) void playNext()
    } else if (row.item.id == musicInfo?.id) {
      togglePlay()
    } else if (playerListId) {
      void playListById(playerListId, row.item.id)
    }
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={close} />
        <View style={[styles.sheet, { backgroundColor: palette.sheet }]}>
          <View style={[styles.dragMark, { backgroundColor: palette.border }]} />
          <View style={styles.header}>
            <Text size={19} color={palette.text} style={styles.heading}>{t('hub_queue')}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={close} style={styles.button}>
              <Icon name="close" size={16} color={palette.text} />
            </Pressable>
          </View>
          <FlatList data={rows} keyExtractor={row => row.key}
            ListEmptyComponent={<Text color={palette.muted} style={styles.empty}>{t('hub_queue_empty')}</Text>}
            renderItem={({ item: row }) => {
              const song = 'progress' in row.item ? row.item.metadata.musicInfo : row.item
              const current = row.item.id == musicInfo?.id && row.pending == null
              return (
                <Pressable accessibilityRole="button" onPress={() => { select(row) }}
                  style={[styles.row, current && { backgroundColor: palette.tint }]}>
                  <Text numberOfLines={1} size={15} color={current ? palette.accent : palette.text}>{song.name}</Text>
                  <Text numberOfLines={1} size={12} color={palette.muted}>{song.singer}</Text>
                </Pressable>
              )
            }}
          />
        </View>
      </View>
    </Modal>
  )
}

export default function PlaybackQueueButton() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={t('hub_queue')} style={styles.button}
        onPress={() => { setVisible(true) }}>
        <Icon name="list-order" size={22} color={palette.text} />
      </Pressable>
      {visible && <PlaybackQueue close={() => { setVisible(false) }} />}
    </>
  )
}

const styles = StyleSheet.create({
  button: { width: 44, height: 45, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.36)' },
  sheet: { maxHeight: '72%', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 8, paddingBottom: 12 },
  dragMark: { alignSelf: 'center', width: 34, height: 4, borderRadius: 3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 17, paddingRight: 5, minHeight: 53 },
  heading: { fontWeight: '700' },
  empty: { paddingHorizontal: 17, paddingTop: 8, paddingBottom: 22 },
  row: { paddingHorizontal: 17, paddingVertical: 8, minHeight: 57, gap: 2, justifyContent: 'center' },
})
