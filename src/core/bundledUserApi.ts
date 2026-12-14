import { readFileAssets } from 'react-native-fs'
import { importUserApi } from './userApi'
import { setApiSource } from './apiSource'
import { getUserApiScript } from '@/utils/data'
import settingState from '@/store/setting/state'
import { state } from '@/store/userApi'

export const BUNDLED_USER_API_ID = 'user_api_bundled_pdone'
const ASSET_PATH = 'sources/pdone-aggregate.js'
let activation: Promise<void> | null = null

export const activateBundledUserApi = async() => {
  activation ??= (async() => {
    const script = await readFileAssets(ASSET_PATH, 'utf8')
    const installed = state.list.some(api => api.id == BUNDLED_USER_API_ID)
    if (!installed && state.list.length >= 20) throw new Error(global.i18n.t('user_api_max_tip'))
    const changed = !installed || (await getUserApiScript(BUNDLED_USER_API_ID)) != script
    if (changed) await importUserApi(script, BUNDLED_USER_API_ID)
    if (changed || settingState.setting['common.apiSource'] != BUNDLED_USER_API_ID || !state.status.status) {
      setApiSource(BUNDLED_USER_API_ID)
    }
  })().finally(() => { activation = null })
  await activation
}
