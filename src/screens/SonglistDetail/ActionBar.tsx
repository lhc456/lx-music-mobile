import { memo } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import PlayAllBar from '@/components/player/PlayAllBar'
import { handleCollect, handlePlay } from './listAction'
import songlistState from '@/store/songlist/state'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { useListInfo } from './state'
import { toast } from '@/utils/tools'

export default memo(function ActionBar({ trackCount }: { trackCount: number }) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const info = useListInfo()

  const playAll = async() => {
    const detail = songlistState.listDetailInfo
    await handlePlay(info.id, info.source, detail.id == info.id && detail.source == info.source ? detail.list : undefined)
  }

  const collect = () => {
    const title = songlistState.listDetailInfo.info.name
    if (title) void handleCollect(info.id, info.source, title).catch(() => { toast(t('list_error')) })
  }

  return (
    <PlayAllBar count={trackCount} onPress={playAll}>
      <Pressable accessibilityRole="button" onPress={collect} style={styles.collect}>
        <Icon name="love" size={16} color={palette.accent} />
        <Text size={14} color={palette.text}>{t('collect_songlist')}</Text>
      </Pressable>
    </PlayAllBar>
  )
})

const styles = StyleSheet.create({
  collect: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
})
