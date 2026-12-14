import { memo, useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { pop } from '@/navigation'
import StatusBar from '@/components/common/StatusBar'
import Text from '@/components/common/Text'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import commonState from '@/store/common/state'
import SettingPopup, { type SettingPopupType } from '../../components/SettingPopup'
import { useStatusbarHeight } from '@/store/common/hook'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import Btn from './Btn'

export const HEADER_HEIGHT = 52
const tabs = ['hub_player_artwork', 'hub_player_lyrics'] as const

export default memo(function Header({ pageIndex, onSelect }: { pageIndex: number, onSelect: (index: number) => void }) {
  const popupRef = useRef<SettingPopupType>(null)
  const palette = useMusicHubPalette()
  const t = useI18n()
  const statusBarHeight = useStatusbarHeight()

  const back = () => {
    const component = commonState.componentIds.playDetail
    if (component) void pop(component)
  }

  return (
    <View style={{ paddingTop: statusBarHeight }} nativeID={NAV_SHEAR_NATIVE_IDS.playDetail_header}>
      <StatusBar />
      <View style={styles.container}>
        <Btn icon="chevron-left" onPress={back} />
        <View style={styles.tabs} accessibilityRole="tablist">
          {tabs.map((label, i) => (
            <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: i == pageIndex }}
              onPress={() => { onSelect(i) }} style={[styles.tab, { borderBottomColor: i == pageIndex ? palette.primary : 'transparent' }]}>
              <Text size={15} color={i == pageIndex ? palette.text : palette.muted}>{t(label)}</Text>
            </Pressable>
          ))}
        </View>
        <Btn icon="slider" onPress={() => { popupRef.current?.show() }} />
      </View>
      <SettingPopup ref={popupRef} direction="vertical" />
    </View>
  )
})

const styles = StyleSheet.create({
  container: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  tabs: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 9 },
  tab: { height: 39, paddingHorizontal: 10, justifyContent: 'center', borderBottomWidth: 2 },
})
