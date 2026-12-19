import {reactive, watch} from 'vue'
import {
	DEFAULT_SPEED_TAP_PREFERENCES,
	STORAGE_KEY_SPEED_TAP_PREFERENCES,
} from '@/game/speed-tap/constant/round'
import type {SpeedTapPreferences} from '../types'

function loadStoredPreferences(): SpeedTapPreferences {
	try {
		const rawValue = localStorage.getItem(STORAGE_KEY_SPEED_TAP_PREFERENCES)
		if(!rawValue) {
			return {...DEFAULT_SPEED_TAP_PREFERENCES}
		}
		const parsed = JSON.parse(rawValue) as Partial<SpeedTapPreferences>
		return {
			durationSeconds:
				typeof parsed.durationSeconds === 'number'
					? parsed.durationSeconds
					: DEFAULT_SPEED_TAP_PREFERENCES.durationSeconds,
			showCountdown: Boolean(parsed.showCountdown ?? DEFAULT_SPEED_TAP_PREFERENCES.showCountdown),
			showProgressRing: Boolean(
				parsed.showProgressRing ?? DEFAULT_SPEED_TAP_PREFERENCES.showProgressRing,
			),
			allowScreenWideTap: Boolean(
				parsed.allowScreenWideTap ?? DEFAULT_SPEED_TAP_PREFERENCES.allowScreenWideTap,
			),
			showRhythmGraph: Boolean(
				parsed.showRhythmGraph ?? DEFAULT_SPEED_TAP_PREFERENCES.showRhythmGraph,
			),
			showMilestoneRanks: Boolean(
				parsed.showMilestoneRanks ?? DEFAULT_SPEED_TAP_PREFERENCES.showMilestoneRanks,
			),
			showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_SPEED_TAP_PREFERENCES.showConfetti),
		}
	} catch {
		return {...DEFAULT_SPEED_TAP_PREFERENCES}
	}
}

const preferences = reactive<SpeedTapPreferences>(loadStoredPreferences())

watch(
	preferences,
	(updatedPreferences) => {
		try {
			localStorage.setItem(STORAGE_KEY_SPEED_TAP_PREFERENCES, JSON.stringify(updatedPreferences))
		} catch {
			// Ignore storage quota errors in restricted browsing modes
		}
	},
	{deep: true},
)

export function useSpeedTapSettings() {
	function resetPreferences(): void {
		Object.assign(preferences, DEFAULT_SPEED_TAP_PREFERENCES)
	}

	return {
		preferences,
		resetPreferences,
	}
}
