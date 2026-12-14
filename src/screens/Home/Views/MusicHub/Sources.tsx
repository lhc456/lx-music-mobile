import { ScrollView, StyleSheet } from 'react-native'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import Source from '../Setting/settings/Basic/Source'

export default function Sources() {
  const palette = useMusicHubPalette()
  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.content}>
      <Source />
    </ScrollView>
  )
}

const styles = StyleSheet.create({ content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16 } })
