import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Image from '@/components/common/Image'
import Text from '@/components/common/Text'
import { NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { useI18n } from '@/lang'
import { pop, useNavigationComponentDidAppear } from '@/navigation'
import { useStatusbarHeight } from '@/store/common/hook'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import ActionBar from './ActionBar'
import { useListInfo } from './state'

export interface HeaderProps {
  componentId: string
  trackCount: number
}

export interface HeaderType {
  setInfo: (info: DetailInfo) => void
}

export interface DetailInfo {
  name: string
  desc: string
  playCount: string
  imgUrl?: string
}

export default forwardRef<HeaderType, HeaderProps>(({ componentId, trackCount }, ref) => {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const statusBarHeight = useStatusbarHeight()
  const info = useListInfo()
  const [detail, setDetail] = useState<DetailInfo>({ name: info.name, desc: info.desc ?? '', playCount: '', imgUrl: info.img })
  const [cover, setCover] = useState(info.img)
  const [visible, setVisible] = useState(false)

  useImperativeHandle(ref, () => ({ setInfo: setDetail }), [])
  useNavigationComponentDidAppear(componentId, () => { setVisible(true) })
  useEffect(() => {
    if (visible) setCover(detail.imgUrl)
  }, [detail.imgUrl, visible])

  return (
    <View style={{ paddingTop: statusBarHeight, backgroundColor: palette.surface }}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('hub_back')} style={styles.back}
          onPress={() => { void pop(componentId) }}>
          <Icon name="chevron-left" color={palette.text} size={17} />
        </Pressable>
      </View>
      <View style={styles.hero}>
        <Image nativeID={`${NAV_SHEAR_NATIVE_IDS.songlistDetail_pic}_to_${info.id}`} url={cover} style={styles.cover} />
        <View style={styles.info} nativeID={NAV_SHEAR_NATIVE_IDS.songlistDetail_title}>
          <Text size={21} color={palette.text} style={styles.title} numberOfLines={2}>{detail.name}</Text>
          {detail.desc ? <Text size={13} color={palette.muted} numberOfLines={3}>{detail.desc}</Text> : null}
          {detail.playCount ? <Text size={12} color={palette.muted}>{detail.playCount}</Text> : null}
        </View>
      </View>
      <ActionBar trackCount={trackCount} />
    </View>
  )
})

const styles = StyleSheet.create({
  top: { minHeight: 46, paddingLeft: 5, justifyContent: 'center' },
  back: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  hero: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingHorizontal: 16, paddingTop: 5, paddingBottom: 11 },
  cover: { width: 102, height: 102, borderRadius: 13 },
  info: { flex: 1, gap: 5 },
  title: { fontWeight: '800' },
})
