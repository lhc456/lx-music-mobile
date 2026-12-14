import { FlatList, Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Image from '@/components/common/Image'
import Text from '@/components/common/Text'
import PlayAllBar from '@/components/player/PlayAllBar'
import { setNavActiveId } from '@/core/common'
import { clearRecentHistory, useRecentTracks } from '@/core/player/recentHistory'
import { useI18n } from '@/lang'
import { useIsPlay, usePlayerMusicInfo } from '@/store/player/hook'
import { confirmDialog } from '@/utils/tools'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { playRecentTracks } from './recentActions'

export default function Recent() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const history = useRecentTracks()
  const { id } = usePlayerMusicInfo()
  const isPlaying = useIsPlay()

  const clear = async() => {
    if (await confirmDialog({
      message: t('recent_clear_confirm'),
      confirmButtonText: t('recent_clear'),
      cancelButtonText: t('list_import_part_button_cancel'),
    })) clearRecentHistory()
  }

  return (
    <FlatList style={{ backgroundColor: palette.background }} contentContainerStyle={styles.content}
      data={history} keyExtractor={item => item.key}
      ListHeaderComponent={history.length
        ? (
            <PlayAllBar count={history.length} onPress={async() => { await playRecentTracks(history) }}>
              <Pressable accessibilityRole="button" style={styles.clear} onPress={() => { void clear() }}>
                <Text color={palette.muted} size={13}>{t('recent_clear')}</Text>
              </Pressable>
            </PlayAllBar>
          )
        : null}
      ListEmptyComponent={(
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: palette.tint }]}>
            <Icon name="list-order" size={28} color={palette.accent} />
          </View>
          <Text color={palette.text} size={19} style={styles.strong}>{t('recent_empty_title')}</Text>
          <Text color={palette.muted} size={13} style={styles.emptyDescription}>{t('recent_empty_detail')}</Text>
          <Pressable accessibilityRole="button" style={[styles.emptyAction, { backgroundColor: palette.tint }]}
            onPress={() => { setNavActiveId('nav_discover') }}>
            <Text color={palette.accent} size={14} style={styles.strong}>{t('nav_discover')}</Text>
          </Pressable>
        </View>
      )}
      renderItem={({ item, index }) => {
        const playing = item.music.id == id && isPlaying
        return (
          <Pressable accessibilityRole="button" onPress={() => { void playRecentTracks(history, index) }}
            style={[styles.row, { borderBottomColor: palette.border }]}>
            <Image url={item.artwork ?? item.music.meta.picUrl} style={styles.cover} />
            <View style={styles.info}>
              <Text color={playing ? palette.accent : palette.text} size={15} numberOfLines={1} style={styles.strong}>{item.music.name}</Text>
              <Text color={palette.muted} size={12} numberOfLines={1}>{item.music.singer || item.music.meta.albumName}</Text>
            </View>
            <Icon name={playing ? 'volume-medium' : 'play-outline'} size={18} color={playing ? palette.accent : palette.muted} />
          </Pressable>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  content: { paddingBottom: 16 },
  clear: { minHeight: 44, justifyContent: 'center' },
  emptyAction: { justifyContent: 'center', minHeight: 38, borderRadius: 19, paddingHorizontal: 13 },
  strong: { fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 16, gap: 11 },
  emptyIcon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  emptyDescription: { textAlign: 'center', marginBottom: 4 },
  row: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 7, marginHorizontal: 16 },
  cover: { width: 44, height: 44, borderRadius: 9 },
  info: { flex: 1, gap: 2 },
})
