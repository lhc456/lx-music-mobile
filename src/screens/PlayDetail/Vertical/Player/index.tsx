import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Text from '@/components/common/Text'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { usePlayerMusicInfo } from '@/store/player/hook'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import MoreBtn from './components/MoreBtn'
import PlayInfo from './components/PlayInfo'
import ControlBtn from './components/ControlBtn'

export default memo(function Player() {
  const music = usePlayerMusicInfo()
  const palette = useMusicHubPalette()

  return (
    <View style={styles.container} nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_player}>
      <View style={styles.title}>
        <Text numberOfLines={1} size={23} style={styles.strong}>{music.name}</Text>
        {music.singer ? <Text numberOfLines={1} size={14} color={palette.muted}>{music.singer}</Text> : null}
      </View>
      <MoreBtn />
      <PlayInfo />
      <ControlBtn />
    </View>
  )
})

const styles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 17, paddingBottom: 6, paddingTop: 4 },
  title: { gap: 3, marginBottom: 7 },
  strong: { fontWeight: '800' },
})
