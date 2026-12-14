import { memo } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useI18n } from '@/lang'
import { useNavActiveId, useStatusbarHeight } from '@/store/common/hook'
import { Icon } from '@/components/common/Icon'
import { confirmDialog, exitApp as backHome } from '@/utils/tools'
import { exitApp, setNavActiveId } from '@/core/common'
import Text from '@/components/common/Text'
import { useSettingValue } from '@/store/setting/hook'
import { useMusicHubPalette } from '@/theme/musicHubPalette'

const menus = [
  { id: 'nav_sources', icon: 'slider' },
  { id: 'nav_setting', icon: 'setting' },
  { id: 'nav_discover', icon: 'home' },
  { id: 'nav_local', icon: 'add_folder' },
  { id: 'nav_recent', icon: 'music_time' },
  { id: 'nav_top', icon: 'leaderboard' },
  { id: 'nav_songlist', icon: 'album' },
] as const

export default memo(function DrawerNav() {
  const palette = useMusicHubPalette()
  const t = useI18n()
  const statusbarHeight = useStatusbarHeight()
  const current = useNavActiveId()
  const showBackBtn = useSettingValue('common.showBackBtn')
  const showExitBtn = useSettingValue('common.showExitBtn')

  const confirmExit = async() => {
    if (await confirmDialog({ message: t('exit_app_tip'), confirmButtonText: t('list_remove_tip_button') })) exitApp('Exit Btn')
  }

  return (
    <View style={[styles.container, { paddingTop: statusbarHeight, backgroundColor: palette.sheet }]}>
      <View style={styles.header}>
        <View style={[styles.brand, { backgroundColor: palette.tint }]}>
          <Icon name="logo" color={palette.accent} size={21} />
        </View>
        <Text size={24} color={palette.text} style={styles.wordmark}>{t('hub_brand')}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {menus.map((menu, index) => (
          <Pressable key={menu.id} accessibilityRole="button" accessibilityState={{ selected: current == menu.id }}
            android_ripple={{ color: palette.tint }}
            style={[styles.row, current == menu.id && { backgroundColor: palette.tint }, index == 2 && styles.section]}
            onPress={() => { global.app_event.changeMenuVisible(false); setNavActiveId(menu.id) }}>
            <Icon name={menu.icon} size={20} color={current == menu.id ? palette.accent : palette.muted} />
            <Text size={16} color={current == menu.id ? palette.accent : palette.text}>{t(menu.id)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        {showBackBtn && <Pressable accessibilityRole="button" style={styles.row} onPress={backHome}>
          <Icon name="home" color={palette.muted} size={20} />
          <Text color={palette.text} size={16}>{t('back_home')}</Text>
        </Pressable>}
        {showExitBtn && <Pressable accessibilityRole="button" style={styles.row} onPress={() => { void confirmExit() }}>
          <Icon name="exit2" color={palette.accent} size={20} />
          <Text color={palette.accent} size={16}>{t('nav_exit')}</Text>
        </Pressable>}
      </View>
    </View>
  )
})

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 12 },
  header: { minHeight: 101, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 7 },
  brand: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  wordmark: { fontWeight: '800' },
  row: { minHeight: 53, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 13, borderRadius: 9, overflow: 'hidden' },
  section: { marginTop: 14 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
})
