import type {VehicleType, VehicleWorldTheme} from '../types'
import {STAR_RACER_PALETTE} from './palette'

export const VEHICLE_WORLD_THEMES: Record<VehicleType, VehicleWorldTheme> = {
	car: {
		sceneryVariant: 'race-circuit',
		backdropPalette: {
			skyTop: '#0369a1',
			skyBottom: '#bae6fd',
			distantHill: '#94a3b8',
			midgroundHill: '#4ade80',
			foregroundHill: '#22c55e',
			cloudFill: '#ffffff',
			accentStar: STAR_RACER_PALETTE.starFill,
			treeTrunk: '#0f172a',
			treeCanopy: '#ef4444',
			cowBody: '#ffffff',
			cowSpot: '#1e293b',
			cowMuzzle: '#facc15',
		},
		trackFill: STAR_RACER_PALETTE.asphaltFill,
		trackBorder: STAR_RACER_PALETTE.asphaltBorder,
		trackKerbBase: STAR_RACER_PALETTE.kerbWhite,
		trackKerbStripe: STAR_RACER_PALETTE.kerbRed,
		hudAccentBorder: STAR_RACER_PALETTE.kerbRed,
		hudAccentText: STAR_RACER_PALETTE.asphaltBorder,
	},
	tractor: {
		sceneryVariant: 'countryside',
		backdropPalette: {
			skyTop: STAR_RACER_PALETTE.skyTop,
			skyBottom: STAR_RACER_PALETTE.skyBottom,
			distantHill: '#4ade80',
			midgroundHill: '#16a34a',
			foregroundHill: '#15803d',
			cloudFill: '#ffffff',
			accentStar: STAR_RACER_PALETTE.starFill,
		},
		trackFill: STAR_RACER_PALETTE.hillFill,
		trackBorder: STAR_RACER_PALETTE.hillBorder,
		trackKerbBase: null,
		trackKerbStripe: null,
		hudAccentBorder: STAR_RACER_PALETTE.hillBorder,
		hudAccentText: STAR_RACER_PALETTE.hillBorder,
	},
	'monster-truck': {
		sceneryVariant: 'race-circuit',
		backdropPalette: {
			skyTop: '#0284c7',
			skyBottom: '#fde68a',
			distantHill: '#d97706',
			midgroundHill: '#b45309',
			foregroundHill: '#92400e',
			cloudFill: '#ffffff',
			accentStar: STAR_RACER_PALETTE.starFill,
			treeTrunk: '#0f172a',
			treeCanopy: '#7c3aed',
			cowBody: '#facc15',
			cowSpot: '#1e293b',
			cowMuzzle: '#f97316',
		},
		trackFill: '#b45309',
		trackBorder: '#451a03',
		trackKerbBase: null,
		trackKerbStripe: null,
		hudAccentBorder: '#7c3aed',
		hudAccentText: '#5b21b6',
	},
}

export function resolveVehicleWorldTheme(vehicleType: VehicleType): VehicleWorldTheme {
	return VEHICLE_WORLD_THEMES[vehicleType]
}
