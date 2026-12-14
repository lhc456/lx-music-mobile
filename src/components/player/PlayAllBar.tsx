import { useRef, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Button from '@/components/common/Button'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { toast } from '@/utils/tools'

function PlayAllButton({ count, onPress }: {
  count: number
  onPress: () => Promise<void>
}) {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const title = t('play_all')

  const handlePress = async() => {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    try {
      await onPress()
    } catch {
      toast(t('play_all_error'))
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <Button accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ busy }}
      disabled={busy} onPress={() => { void handlePress() }} style={styles.button}>
      <View style={[styles.disc, { backgroundColor: palette.primary }]}>
        <Icon name="play" size={12} color={palette.onPrimary} />
      </View>
      <Text size={15} color={palette.text} style={styles.label}>{title}</Text>
      <Text size={13} color={palette.muted}>· {t('hub_track_count', { count })}</Text>
    </Button>
  )
}

export default function PlayAllBar({ count, onPress, children }: {
  count: number
  onPress: () => Promise<void>
  children?: ReactNode
}) {
  const palette = useMusicHubPalette()
  if (!count && !children) return null
  return (
    <View style={[styles.bar, { backgroundColor: palette.background, borderBottomColor: palette.border }]}>
      {count > 0 && <PlayAllButton count={count} onPress={onPress} />}
      {children && <View style={styles.actions}>{children}</View>}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 46,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center' },
  button: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingRight: 6,
  },
  disc: { width: 27, height: 27, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  label: { fontWeight: '700' },
})
