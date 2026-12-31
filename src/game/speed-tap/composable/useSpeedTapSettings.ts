import {useGamePreferences} from '@/composable/state/useGamePreferences'
import {
	DEFAULT_SPEED_TAP_PREFERENCES,
	STORAGE_KEY_SPEED_TAP_PREFERENCES,
} from '@/game/speed-tap/constant/round'
import type {SpeedTapPreferences} from '../types'

function sanitizeSpeedTapPreferences(parsed: Partial<SpeedTapPreferences>): SpeedTapPreferences {
	return {
		durationSeconds:
			typeof parsed.durationSeconds === 'number'
				? parsed.durationSeconds
				: DEFAULT_SPEED_TAP_PREFERENCES.durationSeconds,
		showCountdown: Boolean(parsed.showCountdown ?? DEFAULT_SPEED_TAP_PREFERENCES.showCountdown),
		showProgress: Boolean(parsed.showProgress ?? DEFAULT_SPEED_TAP_PREFERENCES.showProgress),
		allowScreenWideTap: Boolean(
			parsed.allowScreenWideTap ?? DEFAULT_SPEED_TAP_PREFERENCES.allowScreenWideTap,
		),
		showRanks: Boolean(parsed.showRanks ?? DEFAULT_SPEED_TAP_PREFERENCES.showRanks),
		showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_SPEED_TAP_PREFERENCES.showConfetti),
	}
}

export function useSpeedTapSettings() {
	return useGamePreferences<SpeedTapPreferences>(
		STORAGE_KEY_SPEED_TAP_PREFERENCES,
		DEFAULT_SPEED_TAP_PREFERENCES,
		sanitizeSpeedTapPreferences,
	)
}
