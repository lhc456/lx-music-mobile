import { useCallback } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import StatusBar from '@/components/common/StatusBar'
import Text from '@/components/common/Text'
import { type NAV_ID_Type } from '@/config/constant'
import { setNavActiveId } from '@/core/common'
import { useI18n } from '@/lang'
import { useNavActiveId, useStatusbarHeight } from '@/store/common/hook'
import commonState from '@/store/common/state'
import { useSettingValue } from '@/store/setting/hook'
import { useBackHandler } from '@/utils/hooks/useBackHandler'
import { useMusicHubPalette } from '@/theme/musicHubPalette'

const isHome = (id: NAV_ID_Type) => id == 'nav_discover' || id == 'nav_library'

export default function Header() {
  const palette = useMusicHubPalette()
  const t = useI18n()
  const id = useNavActiveId()
  const statusBarHeight = useStatusbarHeight()
  const drawerPosition = useSettingValue('common.drawerLayoutPosition')
  const root = isHome(id)

  useBackHandler(useCallback(() => {
    const active = commonState.navActiveId
    if (Object.keys(commonState.componentIds).length != 1 || isHome(active) || active == 'nav_setting') return false
    setNavActiveId(active == 'nav_top_detail' ? 'nav_top' : 'nav_discover')
    return true
  }, []))

  const openMenu = () => { global.app_event.changeMenuVisible(true) }
  const back = () => {
    const parent = id == 'nav_setting' ? commonState.lastNavActiveId : id == 'nav_top_detail' ? 'nav_top' : 'nav_discover'
    setNavActiveId(parent)
  }
  const menu = (
    <Pressable accessibilityRole="button" accessibilityLabel={t('hub_menu')} style={styles.control} onPress={openMenu}>
      <Icon name="menu" size={21} color={palette.text} />
    </Pressable>
  )

  return (
    <View style={{ paddingTop: statusBarHeight, backgroundColor: palette.surface }}>
      <StatusBar />
      {id != 'nav_search' && (
        <View style={[styles.bar, { borderBottomColor: palette.border }]}>
          {root ? drawerPosition == 'left' && menu : (
            <Pressable accessibilityRole="button" accessibilityLabel={t('hub_back')} style={styles.control} onPress={back}>
              <Icon name="chevron-left" size={17} color={palette.text} />
            </Pressable>
          )}
          {root ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('hub_search_placeholder')}
              style={[styles.search, { backgroundColor: palette.field }]} onPress={() => { setNavActiveId('nav_search') }}>
              <Icon name="search-2" size={17} color={palette.muted} />
              <Text size={16} color={palette.muted} numberOfLines={1}>{t('hub_search_music')}</Text>
            </Pressable>
          ) : <Text accessibilityRole="header" color={palette.text} size={18} style={styles.title}>{t(id)}</Text>}
          {root && drawerPosition == 'right' && menu}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { height: 59, paddingLeft: 5, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 5, borderBottomWidth: StyleSheet.hairlineWidth },
  control: { width: 43, height: 47, alignItems: 'center', justifyContent: 'center' },
  search: { flex: 1, height: 41, flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 21, paddingHorizontal: 13 },
  title: { flex: 1, fontWeight: '700' },
})
