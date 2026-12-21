import {reactive, watch} from 'vue'
import {
	DEFAULT_POP_IT_PREFERENCES,
	POP_IT_GAME_MODES,
	STORAGE_KEY_POP_IT_PREFERENCES,
} from '../constant/balloon'
import type {PopItGameMode, PopItPreferences} from '../types'

function loadStoredPreferences(): PopItPreferences {
	try {
		const rawValue = localStorage.getItem(STORAGE_KEY_POP_IT_PREFERENCES)
		if(!rawValue) {
			return {...DEFAULT_POP_IT_PREFERENCES}
		}
		const parsed = JSON.parse(rawValue) as Partial<PopItPreferences>
		const storedMode = POP_IT_GAME_MODES.includes(parsed.gameMode as PopItGameMode)
			? (parsed.gameMode as PopItGameMode)
			: DEFAULT_POP_IT_PREFERENCES.gameMode

		return {
			gameMode: storedMode,
			showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_POP_IT_PREFERENCES.showConfetti),
			gentleSpeed: Boolean(parsed.gentleSpeed ?? DEFAULT_POP_IT_PREFERENCES.gentleSpeed),
		}
	} catch {
		return {...DEFAULT_POP_IT_PREFERENCES}
	}
}

const preferences = reactive<PopItPreferences>(loadStoredPreferences())

watch(
	preferences,
	(updatedPreferences) => {
		try {
			localStorage.setItem(STORAGE_KEY_POP_IT_PREFERENCES, JSON.stringify(updatedPreferences))
		} catch {
			// Ignore storage quota errors in restricted browsing modes
		}
	},
	{deep: true},
)

export function usePopItSettings() {
	function resetPreferences(): void {
		Object.assign(preferences, DEFAULT_POP_IT_PREFERENCES)
	}

	return {
		preferences,
		resetPreferences,
	}
}
