import { Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { setNavActiveId } from '@/core/common'
import { useRecentTracks } from '@/core/player/recentHistory'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import Library from './Library'
import Picks from './Picks'

const shortcuts = [
  { id: 'nav_local', icon: 'add_folder', label: 'nav_local' },
  { id: 'nav_sources', icon: 'setting', label: 'nav_sources' },
  { id: 'nav_top', icon: 'leaderboard', label: 'nav_top' },
  { id: 'nav_songlist', icon: 'album', label: 'hub_browse_playlists' },
] as const

export default function Discover({ showPicks = true }: { showPicks?: boolean }) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const recent = useRecentTracks()
  const surface = { backgroundColor: palette.surface, borderColor: palette.border }

  return <Library header={(
    <View style={styles.shortcuts}>
      {showPicks && <Picks />}
      <Pressable accessibilityRole="button" onPress={() => { setNavActiveId('nav_recent') }}
        android_ripple={{ color: palette.tint }} style={[styles.card, styles.recent, surface]}>
        <View style={[styles.icon, { backgroundColor: palette.tint }]}>
          <Icon name="music_time" size={22} color={palette.accent} />
        </View>
        <View style={styles.recentContent}>
          <Text size={16} color={palette.text} style={styles.label}>{t('nav_recent')}</Text>
          <Text size={13} color={palette.muted} numberOfLines={1}>
            {recent.length ? recent.slice(0, 3).map(entry => entry.music.name).join(' · ') : t('recent_empty_title')}
          </Text>
        </View>
        <Icon name="chevron-right" size={13} color={palette.muted} />
      </Pressable>
      <View style={styles.grid}>
        {shortcuts.map(item => (
          <Pressable key={item.id} accessibilityRole="button" android_ripple={{ color: palette.tint }}
            onPress={() => { setNavActiveId(item.id) }} style={[styles.card, styles.tile, surface]}>
            <View style={[styles.icon, { backgroundColor: palette.tint }]}>
              <Icon name={item.icon} size={21} color={palette.accent} />
            </View>
            <Text color={palette.text} size={15} numberOfLines={1} style={styles.tileName}>{t(item.label)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )} />
}

const styles = StyleSheet.create({
  shortcuts: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 19, gap: 12 },
  card: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 9,
  },
  recent: { minHeight: 77, paddingRight: 13 },
  recentContent: { flex: 1, gap: 3 },
  label: { fontWeight: '700' },
  grid: { gap: 10, flexDirection: 'row', flexWrap: 'wrap' },
  tile: { flexBasis: '46%', flexGrow: 1, minHeight: 62 },
  tileName: { fontWeight: '600', flex: 1 },
  icon: { width: 43, height: 43, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
})
