import {useGamePreferences} from '@/composable/useGamePreferences'
import {
	DEFAULT_STAR_RACER_PREFERENCES,
	STORAGE_KEY_STAR_RACER_PREFERENCES,
} from '../constant/physics'
import type {StarRacerPreferences} from '../types'

function sanitizeStarRacerPreferences(
	parsed: Partial<StarRacerPreferences>,
): StarRacerPreferences {
	return {
		showHopControl: Boolean(
			parsed.showHopControl ?? DEFAULT_STAR_RACER_PREFERENCES.showHopControl,
		),
		gentleSpeed: Boolean(parsed.gentleSpeed ?? DEFAULT_STAR_RACER_PREFERENCES.gentleSpeed),
		showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_STAR_RACER_PREFERENCES.showConfetti),
	}
}

export function useStarRacerSettings() {
	return useGamePreferences<StarRacerPreferences>(
		STORAGE_KEY_STAR_RACER_PREFERENCES,
		DEFAULT_STAR_RACER_PREFERENCES,
		sanitizeStarRacerPreferences,
	)
}
