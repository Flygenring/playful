import {useGamePreferences} from '@/composable/useGamePreferences'
import {
	DEFAULT_STAR_RACER_PREFERENCES,
	STORAGE_KEY_STAR_RACER_PREFERENCES,
} from '../constant/physics'
import {STAR_RACER_VEHICLE_IDS} from '../constant/vehicles'
import type {RacerVehicleType, StarRacerPreferences} from '../types'

function sanitizeStarRacerPreferences(
	parsed: Partial<StarRacerPreferences>,
): StarRacerPreferences {
	const storedVehicle = STAR_RACER_VEHICLE_IDS.includes(parsed.vehicle as RacerVehicleType)
		? (parsed.vehicle as RacerVehicleType)
		: DEFAULT_STAR_RACER_PREFERENCES.vehicle

	return {
		vehicle: storedVehicle,
		showHopControl: Boolean(
			parsed.showHopControl ?? DEFAULT_STAR_RACER_PREFERENCES.showHopControl,
		),
		gentleSpeed: Boolean(parsed.gentleSpeed ?? DEFAULT_STAR_RACER_PREFERENCES.gentleSpeed),
		showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_STAR_RACER_PREFERENCES.showConfetti),
		showObstacles: Boolean(parsed.showObstacles ?? DEFAULT_STAR_RACER_PREFERENCES.showObstacles),
	}
}

export function useStarRacerSettings() {
	return useGamePreferences<StarRacerPreferences>(
		STORAGE_KEY_STAR_RACER_PREFERENCES,
		DEFAULT_STAR_RACER_PREFERENCES,
		sanitizeStarRacerPreferences,
	)
}
