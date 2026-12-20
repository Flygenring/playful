import type {BackdropPalette, ColorTheme, TimeOfDay} from '@/type/graphics'

/**
 * Time-of-day backdrop palettes for the lobby landscape.
 */
export const TIME_OF_DAY_BACKDROP_PALETTES: Record<TimeOfDay, BackdropPalette> = {
	morning: {
		skyTop: '#fbcfe8',
		skyBottom: '#fed7aa',
		distantHill: '#c4b5fd',
		midgroundHill: '#86efac',
		foregroundHill: '#4ade80',
		cloudFill: '#fff7ed',
		accentStar: '#fde047',
	},
	day: {
		skyTop: '#bae6fd',
		skyBottom: '#fef3c7',
		distantHill: '#a7f3d0',
		midgroundHill: '#6ee7b7',
		foregroundHill: '#34d399',
		cloudFill: '#ffffff',
		accentStar: '#fde047',
	},
	evening: {
		skyTop: '#93c5fd',
		skyBottom: '#fde68a',
		distantHill: '#99f6e4',
		midgroundHill: '#5eead4',
		foregroundHill: '#0d9488',
		cloudFill: '#fef9c3',
		accentStar: '#fef08a',
	},
	night: {
		skyTop: '#0f172a',
		skyBottom: '#1e3a8a',
		distantHill: '#1e293b',
		midgroundHill: '#334155',
		foregroundHill: '#0f766e',
		cloudFill: '#cbd5e1',
		accentStar: '#fef08a',
	},
}

/**
 * Default sensory-friendly pastel colour theme designed for calm visual contrast.
 */
export const CALM_PASTEL_THEME: ColorTheme = {
	id: 'calm-pastel',
	backdrop: TIME_OF_DAY_BACKDROP_PALETTES.day,
	interface: {
		surfacePrimary: '#ffffff',
		surfaceSecondary: '#f1f5f9',
		textPrimary: '#0f172a',
		textSecondary: '#475569',
		accentPrimary: '#0284c7',
		accentSuccess: '#059669',
		accentWarning: '#d97706',
		overlayBackdrop: 'rgba(15, 23, 42, 0.72)',
	},
}


/**
 * High-contrast dark backdrop and interface palette for improved visual accessibility.
 */
export const HIGH_CONTRAST_THEME: ColorTheme = {
	id: 'high-contrast',
	backdrop: {
		skyTop: '#0f172a',
		skyBottom: '#1e293b',
		distantHill: '#334155',
		midgroundHill: '#475569',
		foregroundHill: '#0284c7',
		cloudFill: '#f8fafc',
		accentStar: '#facc15',
	},
	interface: {
		surfacePrimary: '#0f172a',
		surfaceSecondary: '#1e293b',
		textPrimary: '#ffffff',
		textSecondary: '#e2e8f0',
		accentPrimary: '#38bdf8',
		accentSuccess: '#4ade80',
		accentWarning: '#fbbf24',
		overlayBackdrop: 'rgba(0, 0, 0, 0.85)',
	},
}

/**
 * Tactile HUD badge colour pairings for the active game stage header.
 */
export const GAME_HUD_PALETTE = {
	exitFill: '#ef4444',
	exitHighlight: '#fca5a5',
	exitBorder: '#7f1d1d',
	titleFill: '#059669',
	titleHighlight: '#10b981',
	titleBorder: '#022c22',
	timerCalmFill: '#e0f2fe',
	timerCalmBorder: '#0284c7',
	timerCalmText: '#0369a1',
	timerCautionFill: '#fef08a',
	timerCautionBorder: '#ca8a04',
	timerCautionText: '#854d0e',
	timerUrgentFill: '#fee2e2',
	timerUrgentBorder: '#dc2626',
	timerUrgentText: '#991b1b',
} as const

/**
 * Tactile cartoon gear colour pairings for the lobby settings trigger.
 */
export const LOBBY_GEAR_PALETTE = {
	bodyFill: '#94a3b8',
	bodyHighlight: '#e2e8f0',
	bodyBorder: '#1e293b',
	hubFill: '#f8fafc',
} as const

/**
 * Tactile cartoon badge colour pairings for the lobby help trigger.
 */
export const LOBBY_HELP_PALETTE = {
	bodyFill: '#38bdf8',
	bodyHighlight: '#bae6fd',
	bodyBorder: '#0369a1',
} as const
