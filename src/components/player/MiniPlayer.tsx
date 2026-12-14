import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import Image from '@/components/common/Image'
import { LIST_IDS, NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { togglePlay } from '@/core/player/player'
import { useI18n } from '@/lang'
import { navigations } from '@/navigation'
import commonState from '@/store/common/state'
import playerState from '@/store/player/state'
import { useIsPlay, usePlayerMusicInfo, useProgress } from '@/store/player/hook'
import { useSettingValue } from '@/store/setting/hook'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { useKeyboard } from '@/utils/hooks'
import PlaybackQueueButton from './PlaybackQueueButton'

const MiniProgress = memo(function MiniProgress() {
  const { maxPlayTime, nowPlayTime } = useProgress()
  const palette = useMusicHubPalette()
  const progress = maxPlayTime > 0 ? Math.max(0, Math.min(100, nowPlayTime / maxPlayTime * 100)) : 0
  return <View style={[styles.track, { backgroundColor: palette.border }]}>
    <View style={[styles.fill, { backgroundColor: palette.primary, width: `${progress}%` }]} />
  </View>
})

export default function MiniPlayer({ isHome = false }: { isHome?: boolean }) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const music = usePlayerMusicInfo()
  const playing = useIsPlay()
  const { keyboardShown } = useKeyboard()
  const hideWithKeyboard = useSettingValue('common.autoHidePlayBar')

  if (hideWithKeyboard && keyboardShown) return null

  const openPlayer = () => {
    const id = commonState.componentIds.home
    if (id && music.id) navigations.pushPlayDetailScreen(id)
  }
  const jumpToTrack = () => {
    const id = playerState.playMusicInfo.listId
    if (isHome && id && id != LIST_IDS.DOWNLOAD) global.app_event.jumpListPosition()
  }

  return (
    <View style={{ backgroundColor: palette.surface }}>
      <MiniProgress />
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel={music.name || t('hub_player_idle')}
          onPress={openPlayer} onLongPress={jumpToTrack} style={styles.song}>
          {music.pic ? (
            <Image url={music.pic} nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_pic} style={styles.cover} />
          ) : (
            <View nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_pic} style={[styles.cover, styles.blank, { backgroundColor: palette.tint }]}>
              <Icon name="logo" size={17} color={palette.accent} />
            </View>
          )}
          <View style={styles.info}>
            <Text size={16} color={palette.text} numberOfLines={1}>{music.name || t('hub_player_idle')}</Text>
            {(music.singer || music.album) ? (
              <Text size={12} color={palette.muted} numberOfLines={1}>{[music.singer, music.album].filter(Boolean).join(' · ')}</Text>
            ) : null}
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t(playing ? 'hub_pause' : 'hub_play')}
          style={styles.control} onPress={togglePlay}>
          <Icon name={playing ? 'pause' : 'play'} size={20} color={palette.text} />
        </Pressable>
        <PlaybackQueueButton />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  track: { height: 2 },
  fill: { height: '100%' },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11 },
  song: { flex: 1, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10 },
  cover: { width: 43, height: 43, borderRadius: 22 },
  blank: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 2 },
  control: { width: 46, height: 48, alignItems: 'center', justifyContent: 'center' },
})
