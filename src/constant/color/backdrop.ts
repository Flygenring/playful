import type {BackdropPalette, TimeOfDay} from '@/type/graphics'
import {COLOR_TOKENS} from './tokens'

/**
 * Time-of-day backdrop palettes for the lobby landscape.
 */
export const TIME_OF_DAY_BACKDROP_PALETTES: Record<TimeOfDay, BackdropPalette> = {
	morning: {
		skyTop: '#dfd0d9',
		skyBottom: '#e5d4bf',
		distantHill: '#c9c2db',
		midgroundHill: '#add1ba',
		foregroundHill: '#92c4a4',
		cloudFill: '#eae5df',
		accentStar: '#e5d58a',
		treeTrunk: COLOR_TOKENS.amberDeep,
		treeCanopy: COLOR_TOKENS.skyDeep,
		cowBody: COLOR_TOKENS.light,
		cowSpot: COLOR_TOKENS.slateDeep,
		cowMuzzle: COLOR_TOKENS.pinkSoft,
	},
	day: {
		skyTop: '#c5d7e0',
		skyBottom: '#e5e0ca',
		distantHill: '#bdd8cb',
		midgroundHill: '#a3d1be',
		foregroundHill: '#89c2ac',
		cloudFill: '#eceeed',
		accentStar: '#e5d58a',
		treeTrunk: COLOR_TOKENS.amberDeep,
		treeCanopy: COLOR_TOKENS.greenDeep,
		cowBody: COLOR_TOKENS.white,
		cowSpot: COLOR_TOKENS.slateDeep,
		cowMuzzle: COLOR_TOKENS.pinkSoft,
	},
	evening: {
		skyTop: '#6b85a8',
		skyBottom: '#bfa87a',
		distantHill: '#759696',
		midgroundHill: '#5c8384',
		foregroundHill: '#3f686a',
		cloudFill: '#cfc7ad',
		accentStar: '#e5deaa',
		treeTrunk: COLOR_TOKENS.amberDeep,
		treeCanopy: COLOR_TOKENS.greenDeep,
		cowBody: COLOR_TOKENS.white,
		cowSpot: COLOR_TOKENS.slateDeep,
		cowMuzzle: COLOR_TOKENS.pinkSoft,
	},
	night: {
		skyTop: '#242d3d',
		skyBottom: '#3a4e7a',
		distantHill: '#394352',
		midgroundHill: '#4c5869',
		foregroundHill: '#396f6b',
		cloudFill: '#b8c0ca',
		accentStar: '#e5deaa',
		treeTrunk: COLOR_TOKENS.amberDeep,
		treeCanopy: COLOR_TOKENS.purpleDeep,
		cowBody: COLOR_TOKENS.light,
		cowSpot: COLOR_TOKENS.purpleDeep,
		cowMuzzle: COLOR_TOKENS.pinkSoft,
	},
}

export const DEFAULT_BACKDROP_SCENERY_COLORS = {
	treeTrunk: COLOR_TOKENS.amberDeep,
	treeCanopy: COLOR_TOKENS.greenDeep,
	cowBody: COLOR_TOKENS.white,
	cowSpot: COLOR_TOKENS.slateDeep,
	cowMuzzle: COLOR_TOKENS.pinkSoft,
} as const
