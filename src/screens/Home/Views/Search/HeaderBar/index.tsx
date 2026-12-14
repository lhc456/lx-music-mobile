import { useRef, forwardRef, useImperativeHandle } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

// import music from '@/utils/musicSdk'
import { BorderWidths } from '@/theme'
// import InsetShadow from 'react-native-inset-shadow'
import SourceSelector, {
  type SourceSelectorType as _SourceSelectorType,
  type SourceSelectorProps as _SourceSelectorProps,
} from '@/components/SourceSelector'
import SearchInput, { type SearchInputType, type SearchInputProps } from './SearchInput'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { type Source as MusicSource } from '@/store/search/music/state'
import { type Source as SonglistSource } from '@/store/search/songlist/state'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { setNavActiveId } from '@/core/common'
import { useI18n } from '@/lang'
import { useMusicHubPalette } from '@/theme/musicHubPalette'
import SearchTypeSelector from '../SearchTypeSelector'

type Sources = Readonly<Array<MusicSource | SonglistSource>>
type SourceSelectorProps = _SourceSelectorProps<Sources>
type SourceSelectorType = _SourceSelectorType<Sources>

export interface HeaderBarProps {
  portrait?: boolean
  onSourceChange: SourceSelectorProps['onSourceChange']
  onTipSearch: SearchInputProps['onChangeText']
  onSearch: SearchInputProps['onSubmit']
  onHideTipList: SearchInputProps['onBlur']
  onShowTipList: SearchInputProps['onTouchStart']
}

export interface HeaderBarType {
  setSourceList: SourceSelectorType['setSourceList']
  setText: SearchInputType['setText']
  focus: SearchInputType['focus']
  blur: SearchInputType['blur']
}


export default forwardRef<HeaderBarType, HeaderBarProps>(({ onSourceChange, onTipSearch, onSearch, onHideTipList, onShowTipList, portrait }, ref) => {
  const sourceSelectorRef = useRef<SourceSelectorType>(null)
  const searchInputRef = useRef<SearchInputType>(null)
  const theme = useTheme()
  const palette = useMusicHubPalette()
  const t = useI18n()

  useImperativeHandle(ref, () => ({
    setSourceList(list, source) {
      sourceSelectorRef.current?.setSourceList(list, source)
    },
    setText(text) {
      searchInputRef.current?.setText(text)
    },
    focus() {
      searchInputRef.current?.focus()
    },
    blur() {
      searchInputRef.current?.blur()
    },
  }), [])


  const input = (
      <SearchInput
        ref={searchInputRef}
        onChangeText={onTipSearch}
        onSubmit={onSearch}
        onBlur={onHideTipList}
        onTouchStart={onShowTipList}
        inputStyle={portrait ? { color: palette.text } : undefined}
      />
  )
  const selector = <SourceSelector ref={sourceSelectorRef} onSourceChange={onSourceChange} center />

  if (portrait) {
    return (
    <View style={{ backgroundColor: palette.surface }}>
      <View style={[portraitStyles.top, { borderBottomColor: palette.border }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('hub_back')} style={portraitStyles.back}
          onPress={() => { searchInputRef.current?.blur(); setNavActiveId('nav_discover') }}>
          <Icon name="chevron-left" size={17} color={palette.text} />
        </Pressable>
        <View style={[portraitStyles.field, { backgroundColor: palette.field }]}>
          <Icon name="search-2" size={16} color={palette.muted} />
          {input}
        </View>
        <Pressable accessibilityRole="button" style={portraitStyles.submit} onPress={() => { searchInputRef.current?.submit() }}>
          <Text size={15} color={palette.accent} style={portraitStyles.submitText}>{t('nav_search')}</Text>
        </Pressable>
      </View>
      <View style={[portraitStyles.filters, { borderBottomColor: palette.border }]}>
        <SearchTypeSelector wide />
        {selector}
      </View>
    </View>
    )
  }

  return (
    <View style={{ ...styles.searchBar, borderBottomColor: theme['c-border-background'] }}>
      {selector}
      {input}
    </View>
  )
})

const styles = createStyle({
  searchBar: {
    flexDirection: 'row',
    height: 38,
    zIndex: 2,
    paddingRight: 10,
    borderBottomWidth: BorderWidths.normal,
  },
})

const portraitStyles = StyleSheet.create({
  top: { height: 58, alignItems: 'center', flexDirection: 'row', gap: 5, paddingRight: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 42, borderRadius: 11, gap: 5, paddingLeft: 10 },
  submit: { paddingHorizontal: 7, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontWeight: '700' },
  filters: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth },
})
