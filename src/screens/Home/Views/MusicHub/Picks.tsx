import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native'
import { Icon } from '@/components/common/Icon'
import Image from '@/components/common/Image'
import Text from '@/components/common/Text'
import OnlineList, { type OnlineListType } from '@/components/OnlineList'
import { LIST_IDS, NAV_SHEAR_NATIVE_IDS } from '@/config/constant'
import { setTempList } from '@/core/list'
import { playList } from '@/core/player/player'
import { listKey } from '@/core/recommendations/ranking'
import { useI18n } from '@/lang'
import { navigations } from '@/navigation'
import commonState from '@/store/common/state'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import { toast } from '@/utils/tools'
import usePicks from './usePicks'

export default function Picks() {
  const t = useI18n()
  const palette = useMusicHubPalette()
  const { data, daily, playlists, busy, failed, refresh } = usePicks()
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)
  const list = useRef<OnlineListType>(null)
  const starting = useRef(false)
  const pages = Math.ceil(playlists.length / 3)
  const offset = page < pages ? page * 3 : 0
  const date = data?.day.split('-').pop() ?? String(new Date().getDate())

  useEffect(() => { setPage(0) }, [data])
  useEffect(() => {
    if (!open) return
    if (!daily.length && !busy) setOpen(false)
    list.current?.setList(daily, false, true)
    list.current?.setStatus(busy ? 'refreshing' : 'end')
  }, [open, daily, busy])

  const play = async(index = 0) => {
    if (!daily[index] || starting.current) return
    starting.current = true
    try {
      await setTempList('daily-recommendations', [...daily])
      await playList(LIST_IDS.TEMP, index)
      setOpen(false)
    } catch {
      toast(t('play_all_error'))
    } finally {
      starting.current = false
    }
  }
  const subtitle = daily.length
    ? daily.slice(0, 3).map(track => track.name).join(' · ')
    : t(busy ? 'list_loading' : 'hub_no_tracks')

  return (
    <View>
      <View style={[styles.banner, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Pressable accessibilityRole="button" style={styles.summary} disabled={!daily.length}
          android_ripple={{ color: palette.tint }} onPress={() => { setOpen(true) }}>
          <View style={[styles.date, { backgroundColor: palette.tint, borderTopColor: palette.primary }]}>
            <Text size={23} color={palette.accent} style={styles.bold}>{date}</Text>
          </View>
          <View style={styles.content}>
            <View style={styles.title}>
              <Text size={18} style={styles.bold} color={palette.text}>{t('hub_daily')}</Text>
              {!!daily.length && <Icon name="chevron-right" size={11} color={palette.muted} />}
            </View>
            <Text size={13} color={palette.muted} numberOfLines={1}>{subtitle}</Text>
          </View>
        </Pressable>
        {daily.length
          ? <Pressable accessibilityRole="button" accessibilityLabel={t('play_all') + ' · ' + t('hub_daily')}
              style={[styles.play, { backgroundColor: palette.primary }]} onPress={() => { void play() }}>
              <Icon name="play" size={17} color={palette.onPrimary} />
            </Pressable>
          : busy ? <ActivityIndicator color={palette.accent} /> : (
              <Pressable accessibilityRole="button" onPress={refresh} style={styles.action}>
                <Text color={palette.accent} size={14}>{t('hub_retry')}</Text>
              </Pressable>
          )}
      </View>

      <View style={styles.heading}>
        <Text accessibilityRole="header" size={18} style={styles.bold} color={palette.text}>{t('hub_recommended_playlists')}</Text>
        {pages > 1 && <Pressable accessibilityRole="button" style={styles.action}
          onPress={() => { setPage((offset / 3 + 1) % pages) }}>
          <Text color={palette.accent} size={14}>{t('hub_rotate')}</Text>
        </Pressable>}
      </View>
      {playlists.length
        ? <View style={styles.tiles}>
            {playlists.slice(offset, offset + 3).map(info => (
              <Pressable key={listKey(info)} accessibilityRole="button" style={styles.tile}
                onPress={() => { navigations.pushSonglistDetailScreen(commonState.componentIds.home!, info) }}>
                <Image url={info.img} nativeID={`${NAV_SHEAR_NATIVE_IDS.songlistDetail_pic}_from_${info.id}`} style={styles.cover} />
                <Text size={13} color={palette.text} numberOfLines={2}>{info.name}</Text>
              </Pressable>
            ))}
          </View>
        : <Text size={13} color={palette.muted}>{t(busy ? 'list_loading' : 'hub_playlists_unavailable')}</Text>}
      {((failed && !!data) || (!playlists.length && !!daily.length)) && !busy && (
        <Pressable accessibilityRole="button" style={styles.action} onPress={refresh}>
          <Text size={13} color={palette.accent}>{failed ? t('hub_cached') + ' · ' : ''}{t('hub_retry')}</Text>
        </Pressable>
      )}

      {open && (
        <Modal transparent animationType="fade" onRequestClose={() => { setOpen(false) }}>
          <View style={styles.overlay}>
            <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => { setOpen(false) }} />
            <View style={[styles.sheet, { backgroundColor: palette.sheet }]}>
              <View style={styles.sheetHeading}>
                <View style={styles.content}>
                  <Text size={19} color={palette.text} style={styles.bold}>{t('hub_daily')}</Text>
                  <Text size={13} color={palette.muted}>{t(failed ? 'hub_cached' : data?.personalized ? 'hub_personalized' : 'hub_popular')}</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={t('close')} style={styles.close} onPress={() => { setOpen(false) }}>
                  <Icon name="close" color={palette.text} size={16} />
                </Pressable>
              </View>
              <OnlineList ref={list} onRefresh={refresh} onLoadMore={() => {}} onPlayList={index => { void play(index) }}
                onPlayAll={async() => { await play() }} playAllEndAction={(
                  <Pressable accessibilityRole="button" disabled={busy} style={styles.action} onPress={refresh}>
                    <Text size={13} color={palette.accent}>{t(busy ? 'list_loading' : 'hub_refresh_picks')}</Text>
                  </Pressable>
                )} />
            </View>
          </View>
        </Modal>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', paddingRight: 13 },
  summary: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 84, paddingHorizontal: 12 },
  date: { width: 48, minHeight: 48, borderTopWidth: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, gap: 4 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bold: { fontWeight: '700' },
  play: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 49, marginTop: 5 },
  action: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  tiles: { flexDirection: 'row', gap: 12, marginBottom: 5 },
  tile: { flex: 1, maxWidth: '32%', gap: 7 },
  cover: { width: '100%', aspectRatio: 1, borderRadius: 12 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.36)' },
  sheet: { height: '84%', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 12, paddingBottom: 12 },
  sheetHeading: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, paddingBottom: 8 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
})
