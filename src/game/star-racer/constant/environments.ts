import {COLOR_TOKENS} from '@/constant/color/tokens'
import type {VehicleType, VehicleWorldTheme} from '../types'
import {STAR_RACER_PALETTE} from './palette'

export const VEHICLE_WORLD_THEMES: Record<VehicleType, VehicleWorldTheme> = {
	car: {
		sceneryVariant: 'race-circuit',
		backdropPalette: {
			skyTop: COLOR_TOKENS.skyDeep,
			skyBottom: COLOR_TOKENS.skySoft,
			distantHill: COLOR_TOKENS.slateSoft,
			midgroundHill: COLOR_TOKENS.greenSoft,
			foregroundHill: COLOR_TOKENS.greenBase,
			cloudFill: COLOR_TOKENS.white,
			accentStar: STAR_RACER_PALETTE.starFill,
			treeTrunk: COLOR_TOKENS.ink,
			treeCanopy: COLOR_TOKENS.redBase,
			cowBody: COLOR_TOKENS.white,
			cowSpot: COLOR_TOKENS.slateDeep,
			cowMuzzle: COLOR_TOKENS.amberBase,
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
			distantHill: COLOR_TOKENS.greenSoft,
			midgroundHill: COLOR_TOKENS.greenBase,
			foregroundHill: COLOR_TOKENS.greenDeep,
			cloudFill: COLOR_TOKENS.white,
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
			skyTop: COLOR_TOKENS.skyBase,
			skyBottom: COLOR_TOKENS.amberSoft,
			distantHill: COLOR_TOKENS.orangeBase,
			midgroundHill: COLOR_TOKENS.amberDeep,
			foregroundHill: COLOR_TOKENS.slateDeep,
			cloudFill: COLOR_TOKENS.white,
			accentStar: STAR_RACER_PALETTE.starFill,
			treeTrunk: COLOR_TOKENS.ink,
			treeCanopy: COLOR_TOKENS.purpleBase,
			cowBody: COLOR_TOKENS.amberBase,
			cowSpot: COLOR_TOKENS.slateDeep,
			cowMuzzle: COLOR_TOKENS.orangeBase,
		},
		trackFill: COLOR_TOKENS.amberDeep,
		trackBorder: COLOR_TOKENS.ink,
		trackKerbBase: null,
		trackKerbStripe: null,
		hudAccentBorder: COLOR_TOKENS.purpleBase,
		hudAccentText: COLOR_TOKENS.purpleDeep,
	},
}

export function resolveVehicleWorldTheme(vehicleType: VehicleType): VehicleWorldTheme {
	return VEHICLE_WORLD_THEMES[vehicleType]
}
