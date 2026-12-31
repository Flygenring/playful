import {useGamePreferences} from '@/composable/state/useGamePreferences'
import {
	DEFAULT_POP_IT_PREFERENCES,
	POP_IT_GAME_MODES,
	STORAGE_KEY_POP_IT_PREFERENCES,
} from '../constant/entity'
import type {PopItGameMode, PopItPreferences} from '../types'

function sanitizePopItPreferences(parsed: Partial<PopItPreferences>): PopItPreferences {
	const storedMode = POP_IT_GAME_MODES.includes(parsed.gameMode as PopItGameMode)
		? (parsed.gameMode as PopItGameMode)
		: DEFAULT_POP_IT_PREFERENCES.gameMode

	return {
		gameMode: storedMode,
		showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_POP_IT_PREFERENCES.showConfetti),
		gentleSpeed: Boolean(parsed.gentleSpeed ?? DEFAULT_POP_IT_PREFERENCES.gentleSpeed),
	}
}

export function usePopItSettings() {
	return useGamePreferences<PopItPreferences>(
		STORAGE_KEY_POP_IT_PREFERENCES,
		DEFAULT_POP_IT_PREFERENCES,
		sanitizePopItPreferences,
	)
}
