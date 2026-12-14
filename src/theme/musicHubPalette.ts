import { processColor } from 'react-native'
import { useSettingValue } from '@/store/setting/hook'
import { useTheme } from '@/store/theme/hook'

const linearize = (channel: number) => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
}

const getTextOnColor = (background: string) => {
  const rgb = processColor(background)
  if (typeof rgb != 'number') return '#FFFFFF'
  const luminance = 0.2126 * linearize((rgb >> 16) & 255) +
    0.7152 * linearize((rgb >> 8) & 255) + 0.0722 * linearize(rgb & 255)
  return luminance > 0.179 ? '#000000' : '#FFFFFF'
}

export const useMusicHubPalette = () => {
  const theme = useTheme()
  const dynamicBg = useSettingValue('theme.dynamicBg')
  const hasBackgroundImage = theme['bg-image'] != null || dynamicBg

  return {
    background: hasBackgroundImage ? 'transparent' : theme.isDark ? theme['c-main-background'] : theme['c-050'],
    surface: theme['c-main-background'],
    sheet: theme['c-content-background'],
    border: theme['c-list-header-border-bottom'],
    field: theme['c-primary-input-background'],
    text: theme['c-font'],
    muted: theme['c-650'],
    accent: theme.isDark ? theme['c-primary-light-100'] : theme['c-primary-dark-300'],
    primary: theme['c-primary'],
    onPrimary: getTextOnColor(theme['c-primary']),
    tint: theme['c-primary-alpha-900'],
  }
}
