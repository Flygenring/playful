import type {ColorTheme} from '@/type/graphics'
import {TIME_OF_DAY_BACKDROP_PALETTES} from './backdrop'
import {COLOR_TOKENS} from './tokens'

/**
 * Default sensory-friendly pastel colour theme designed for calm visual contrast.
 */
export const CALM_PASTEL_THEME: ColorTheme = {
	id: 'calm-pastel',
	backdrop: TIME_OF_DAY_BACKDROP_PALETTES.day,
	interface: {
		surfacePrimary: COLOR_TOKENS.white,
		surfaceSecondary: COLOR_TOKENS.light,
		surfaceSubtle: COLOR_TOKENS.light,
		borderSubtle: COLOR_TOKENS.light,
		borderControl: COLOR_TOKENS.slateSoft,
		textPrimary: COLOR_TOKENS.ink,
		textSecondary: COLOR_TOKENS.slateBase,
		textMuted: COLOR_TOKENS.slateBase,
		accentPrimary: COLOR_TOKENS.skyDeep,
		accentPrimaryDark: COLOR_TOKENS.skyDeep,
		accentPrimarySoft: COLOR_TOKENS.skySoft,
		accentSuccess: COLOR_TOKENS.greenBase,
		accentWarning: COLOR_TOKENS.amberBase,
		accentDanger: COLOR_TOKENS.redDeep,
		overlayBackdrop: COLOR_TOKENS.overlayModal,
	},
}

/**
 * High-contrast dark backdrop and interface palette for improved visual accessibility.
 */
export const HIGH_CONTRAST_THEME: ColorTheme = {
	id: 'high-contrast',
	backdrop: {
		skyTop: COLOR_TOKENS.ink,
		skyBottom: COLOR_TOKENS.slateDeep,
		distantHill: COLOR_TOKENS.slateBase,
		midgroundHill: COLOR_TOKENS.slateSoft,
		foregroundHill: COLOR_TOKENS.skyBase,
		cloudFill: COLOR_TOKENS.skySoft,
		accentStar: COLOR_TOKENS.amberBase,
	},
	interface: {
		surfacePrimary: COLOR_TOKENS.ink,
		surfaceSecondary: COLOR_TOKENS.slateDeep,
		surfaceSubtle: COLOR_TOKENS.slateDeep,
		borderSubtle: COLOR_TOKENS.slateBase,
		borderControl: COLOR_TOKENS.slateSoft,
		textPrimary: COLOR_TOKENS.white,
		textSecondary: COLOR_TOKENS.light,
		textMuted: COLOR_TOKENS.light,
		accentPrimary: COLOR_TOKENS.skyBase,
		accentPrimaryDark: COLOR_TOKENS.skySoft,
		accentPrimarySoft: COLOR_TOKENS.skyDeep,
		accentSuccess: COLOR_TOKENS.greenBase,
		accentWarning: COLOR_TOKENS.amberBase,
		accentDanger: COLOR_TOKENS.redBase,
		overlayBackdrop: COLOR_TOKENS.overlayDark,
	},
}
