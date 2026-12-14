import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { setNavActiveId } from '@/core/common'
import { getBoardsList } from '@/core/leaderboard'
import { useI18n } from '@/lang'
import { useNavActiveId, useSourceNames } from '@/store/common/hook'
import boardState, { type BoardItem } from '@/store/leaderboard/state'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { getLeaderboardSetting, saveLeaderboardSetting } from '@/utils/data'
import { toast } from '@/utils/tools'
import MusicList, { type MusicListType } from '../Leaderboard/MusicList'
import { handleCollect } from '../Leaderboard/listAction'

export let openedChart: { source: LX.OnlineSource, id: string, name: string } | null = null

export function ChartTracks() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const active = useNavActiveId()
  const list = useRef<MusicListType>(null)
  const chart = openedChart

  useEffect(() => {
    if (active == 'nav_top_detail' && chart) list.current?.loadList(chart.source, chart.id)
  }, [active, chart])

  if (!chart) return null

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.detail, { backgroundColor: palette.tint }]}>
        <Icon name="leaderboard" size={27} color={palette.accent} />
        <Text size={24} color={palette.text} style={styles.heading}>{chart.name}</Text>
      </View>
      <MusicList ref={list} playAllEndAction={(
        <Pressable accessibilityRole="button" style={styles.collect}
          onPress={() => { void handleCollect(chart.id, chart.name, chart.source).catch(() => { toast(t('list_error')) }) }}>
          <Icon name="love" size={16} color={palette.accent} />
          <Text size={14} color={palette.text}>{t('collect_songlist')}</Text>
        </Pressable>
      )} />
    </View>
  )
}

export default function Charts() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const names = useSourceNames()
  const [source, setSource] = useState<LX.OnlineSource | null>(null)
  const [boards, setBoards] = useState<BoardItem[] | null>(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => { void getLeaderboardSetting().then(({ source }) => { setSource(source) }) }, [])
  useEffect(() => {
    if (!source) return
    let active = true
    setBoards(null)
    void getBoardsList(source).then(items => {
      if (active) setBoards(items)
    }).catch(() => {
      if (active) setBoards([])
    })
    return () => { active = false }
  }, [retry, source])

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.filters, { backgroundColor: palette.surface, borderBottomColor: palette.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {boardState.sources.map(item => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: item == source }} key={item}
              style={[styles.chip, { backgroundColor: item == source ? palette.tint : palette.field }]}
              onPress={() => { setSource(item) }}>
              <Text size={13} color={item == source ? palette.accent : palette.muted}>{names[item] ?? item}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {boards == null
        ? <ActivityIndicator color={palette.accent} style={styles.empty} />
        : <FlatList data={boards} numColumns={2} keyExtractor={item => item.id}
            contentContainerStyle={styles.grid} columnWrapperStyle={styles.columns}
            ListEmptyComponent={<Text onPress={() => { setRetry(value => value + 1) }}
              style={styles.empty} color={palette.muted}>{t('list_error')}</Text>}
            renderItem={({ item, index }) => (
              <Pressable accessibilityRole="button" style={styles.card} onPress={() => {
                if (!source) return
                openedChart = { source, id: item.id, name: item.name }
                void saveLeaderboardSetting({ source, boardId: item.id })
                setNavActiveId('nav_top_detail')
              }}>
                <View style={[styles.cover, { backgroundColor: index % 2 ? palette.field : palette.tint }]}>
                  <Icon name="leaderboard" size={39} color={palette.accent} />
                </View>
                <Text size={15} color={palette.text} numberOfLines={2}>{item.name}</Text>
              </Pressable>
            )}
          />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { borderBottomWidth: StyleSheet.hairlineWidth },
  chips: { paddingHorizontal: 14, paddingVertical: 8, gap: 7 },
  chip: { minHeight: 34, borderRadius: 17, paddingHorizontal: 12, justifyContent: 'center' },
  grid: { paddingHorizontal: 15, paddingTop: 14, paddingBottom: 16 },
  columns: { gap: 12 },
  card: { flexBasis: '48%', flexShrink: 1, gap: 6, marginBottom: 15 },
  cover: { width: '100%', aspectRatio: 1, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  empty: { padding: 20, textAlign: 'center' },
  detail: { minHeight: 130, alignItems: 'flex-start', justifyContent: 'flex-end', paddingHorizontal: 17, paddingVertical: 14, gap: 5 },
  heading: { fontWeight: '700' },
  collect: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
})
