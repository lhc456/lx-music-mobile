import { Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import PlaybackQueueButton from '@/components/player/PlaybackQueueButton'
import { playNext, playPrev, togglePlay } from '@/core/player/player'
import { useI18n } from '@/lang'
import { useIsPlay } from '@/store/player/hook'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import PlayModeBtn from './MoreBtn/PlayModeBtn'

export default function ControlBtn() {
  const t = useI18n()
  const playing = useIsPlay()
  const palette = useMusicHubPalette()

  return (
    <View style={styles.row}>
      <PlayModeBtn />
      <Pressable accessibilityRole="button" accessibilityLabel={t('hub_previous_track')} style={styles.secondary}
        onPress={() => { void playPrev() }}>
        <Icon name="prevMusic" color={palette.text} size={24} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t(playing ? 'hub_pause' : 'hub_play')}
        style={[styles.primary, { backgroundColor: palette.primary }]} onPress={togglePlay}>
        <Icon name={playing ? 'pause' : 'play'} color={palette.onPrimary} size={29} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('hub_next_track')} style={styles.secondary}
        onPress={() => { void playNext() }}>
        <Icon name="nextMusic" color={palette.text} size={24} />
      </Pressable>
      <PlaybackQueueButton />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { minHeight: 78, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  secondary: { width: 43, height: 47, justifyContent: 'center', alignItems: 'center' },
  primary: { width: 63, height: 63, borderRadius: 33, alignItems: 'center', justifyContent: 'center' },
})
