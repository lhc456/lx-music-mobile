import { TouchableOpacity } from 'react-native'
import { Icon } from '@/components/common/Icon'
import { useIsPlay } from '@/store/player/hook'
import { useTheme } from '@/store/theme/hook'
import { playNext, playPrev, togglePlay } from '@/core/player/player'
import { createStyle } from '@/utils/tools'
import { useHorizontalMode } from '@/utils/hooks'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'

const BTN_SIZE = 24
const handlePlayPrev = () => {
  void playPrev()
}
const handlePlayNext = () => {
  void playNext()
}

const PlayPrevBtn = () => {
  const theme = useTheme()

  return (
    <TouchableOpacity style={styles.cotrolBtn} activeOpacity={0.5} onPress={handlePlayPrev}>
      <Icon name='prevMusic' color={theme['c-button-font']} size={BTN_SIZE} />
    </TouchableOpacity>
  )
}

const PlayNextBtn = ({ compact }: { compact: boolean }) => {
  const theme = useTheme()
  const palette = useMusicHubPalette()
  const t = useI18n()

  return (
    <TouchableOpacity style={styles.cotrolBtn} accessibilityRole="button" accessibilityLabel={t('hub_next_track')} activeOpacity={0.5} onPress={handlePlayNext}>
      <Icon name='nextMusic' color={compact ? palette.accent : theme['c-button-font']} size={compact ? 19 : BTN_SIZE} />
    </TouchableOpacity>
  )
}

const TogglePlayBtn = ({ compact }: { compact: boolean }) => {
  const isPlay = useIsPlay()
  const theme = useTheme()
  const palette = useMusicHubPalette()
  const t = useI18n()

  return (
    <TouchableOpacity style={[styles.cotrolBtn, compact && [styles.compactPlay, { backgroundColor: palette.tint }]]}
      hitSlop={compact ? 4 : undefined} accessibilityRole="button" accessibilityLabel={t(isPlay ? 'hub_pause' : 'hub_play')}
      activeOpacity={0.5} onPress={togglePlay}>
      <Icon name={isPlay ? 'pause' : 'play'} color={compact ? palette.accent : theme['c-button-font']} size={compact ? 19 : BTN_SIZE} />
    </TouchableOpacity>
  )
}

export default ({ compact = false }: { compact?: boolean }) => {
  const isHorizontalMode = useHorizontalMode()
  return (
    <>
      {/* <TouchableOpacity activeOpacity={0.5} onPress={toggleNextPlayMode}>
        <Text style={{ ...styles.cotrolBtn }}>
          <Icon name={playModeIcon} style={{ color: theme.secondary10 }} size={18} />
        </Text>
      </TouchableOpacity>
    */}
      {/* {btnPrev} */}
      { isHorizontalMode ? <PlayPrevBtn /> : null }
      <TogglePlayBtn compact={compact} />
      <PlayNextBtn compact={compact} />
    </>
  )
}


const styles = createStyle({
  compactPlay: {
    width: 37,
    height: 37,
    borderRadius: 19,
  },
  cotrolBtn: {
    width: 46,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',

    // backgroundColor: '#ccc',
    shadowOpacity: 1,
    textShadowRadius: 1,
  },
})
