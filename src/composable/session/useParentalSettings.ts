import {reactive, watch} from 'vue'
import {DEFAULT_PARENTAL_SETTINGS, detectBrowserLocale} from '@/constant/defaultSettings.ts'
import {loadParentalSettings, persistParentalSettings} from '@/engine/storageParental.ts'
import type {ParentalSettings} from '@/type/parental.ts'

const parentalSettings = reactive<ParentalSettings>(loadParentalSettings())

watch(
	parentalSettings,
	() => {
		persistParentalSettings(parentalSettings)
	},
	{deep: true, immediate: true},
)

/**
 * Provides singleton reactive access to persisted grown-up settings
 * (language, player name, sky theme, audio mute, reduced motion, and timer limits).
 */
export function useParentalSettings() {
	function resetParentalSettings(): void {
		Object.assign(parentalSettings, {
			...DEFAULT_PARENTAL_SETTINGS,
			locale: detectBrowserLocale(),
			hiddenGameIds: new Array<string>(),
		})
	}

	return {
		settings: parentalSettings,
		resetParentalSettings,
	}
}
