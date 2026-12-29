import type {BackdropPalette, ColorTheme, TimeOfDay} from '@/type/graphics'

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
		treeTrunk: '#451a03',
		treeCanopy: '#1e3a8a',
		cowBody: '#e2e8f0',
		cowSpot: '#1e293b',
		cowMuzzle: '#f9a8d4',
	},
	day: {
		skyTop: '#c5d7e0',
		skyBottom: '#e5e0ca',
		distantHill: '#bdd8cb',
		midgroundHill: '#a3d1be',
		foregroundHill: '#89c2ac',
		cloudFill: '#eceeed',
		accentStar: '#e5d58a',
		treeTrunk: '#78350f',
		treeCanopy: '#15803d',
		cowBody: '#ffffff',
		cowSpot: '#1e293b',
		cowMuzzle: '#fbcfe8',
	},
	evening: {
		skyTop: '#6b85a8',
		skyBottom: '#bfa87a',
		distantHill: '#759696',
		midgroundHill: '#5c8384',
		foregroundHill: '#3f686a',
		cloudFill: '#cfc7ad',
		accentStar: '#e5deaa',
		treeTrunk: '#78350f',
		treeCanopy: '#166534',
		cowBody: '#ffffff',
		cowSpot: '#1e293b',
		cowMuzzle: '#fbcfe8',
	},
	night: {
		skyTop: '#242d3d',
		skyBottom: '#3a4e7a',
		distantHill: '#394352',
		midgroundHill: '#4c5869',
		foregroundHill: '#396f6b',
		cloudFill: '#b8c0ca',
		accentStar: '#e5deaa',
		treeTrunk: '#431407',
		treeCanopy: '#581c87',
		cowBody: '#ffedd5',
		cowSpot: '#3b0764',
		cowMuzzle: '#f9a8d4',
	},
}

export const DEFAULT_BACKDROP_SCENERY_COLORS = {
	treeTrunk: '#78350f',
	treeCanopy: '#166534',
	cowBody: '#ffffff',
	cowSpot: '#1e293b',
	cowMuzzle: '#fbcfe8',
} as const

/**
 * Default sensory-friendly pastel colour theme designed for calm visual contrast.
 */
export const CALM_PASTEL_THEME: ColorTheme = {
	id: 'calm-pastel',
	backdrop: TIME_OF_DAY_BACKDROP_PALETTES.day,
	interface: {
		surfacePrimary: '#ffffff',
		surfaceSecondary: '#f1f5f9',
		surfaceSubtle: '#f8fafc',
		borderSubtle: '#e2e8f0',
		borderControl: '#cbd5e1',
		textPrimary: '#0f172a',
		textSecondary: '#475569',
		textMuted: '#64748b',
		accentPrimary: '#0284c7',
		accentPrimaryDark: '#0369a1',
		accentPrimarySoft: '#e0f2fe',
		accentSuccess: '#059669',
		accentWarning: '#d97706',
		accentDanger: '#b91c1c',
		overlayBackdrop: 'rgba(15, 23, 42, 0.78)',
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
		surfaceSubtle: '#1e293b',
		borderSubtle: '#334155',
		borderControl: '#475569',
		textPrimary: '#ffffff',
		textSecondary: '#e2e8f0',
		textMuted: '#cbd5e1',
		accentPrimary: '#38bdf8',
		accentPrimaryDark: '#7dd3fc',
		accentPrimarySoft: '#0c4a6e',
		accentSuccess: '#4ade80',
		accentWarning: '#fbbf24',
		accentDanger: '#f87171',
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
 * Tactile cartoon arrow colour pairings for the lobby scroll triggers.
 */
export const LOBBY_SCROLL_ARROW_PALETTE = {
	bodyFill: '#facc15',
	bodyHighlight: '#fef08a',
	bodyBorder: '#78350f',
} as const

/**
 * Tactile cartoon badge colour pairings for the lobby help trigger.
 */
export const LOBBY_HELP_PALETTE = {
	bodyFill: '#38bdf8',
	bodyHighlight: '#bae6fd',
	bodyBorder: '#0369a1',
} as const


/**
 * Tactile cartoon sky-banner colour pairings for the lobby title sign.
 */
export const LOBBY_TITLE_SIGN_PALETTE = {
	frameFill: '#38bdf8',
	frameHighlight: '#bae6fd',
	frameBorder: '#0369a1',
	faceFill: '#ffffff',
	textFill: '#facc15',
	textStroke: '#78350f',
	starFill: '#facc15',
	starBorder: '#854d0e',
	pennantCoral: '#fb7185',
	pennantMint: '#4ade80',
} as const

/**
 * Shared overlay, plaque, and illustration colour pairings.
 */
export const OVERLAY_PALETTE = {
	defaultTextShadow: 'rgba(15, 23, 42, 0.35)',
	plaqueInsetHighlight: '#bae6fd',
	plaqueTitleSuccess: '#15803d',
	countdownFill: '#facc15',
	countdownBorder: '#854d0e',
	countdownText: '#78350f',
	resumeOrbBorder: '#115e59',
	resumeOrbHighlight: '#99f6e4',
	resumeOrbMid: '#2dd4bf',
	resumeOrbDeep: '#0d9488',
	resumeTriangleStroke: '#0f766e',
	nightSurface: '#eef2ff',
	nightBorder: '#6366f1',
	nightTitle: '#1e1b4b',
	nightMessage: '#3730a3',
	nightBadgeFill: '#e0e7ff',
	nightBadgeBorder: '#818cf8',
	dayMoonBackdrop: '#e0f2fe',
	dayMoonFill: '#38bdf8',
	dayMoonBorder: '#0369a1',
	dayMoonStar: '#fbbf24',
	nightMoonBackdrop: '#1e1b4b',
	nightMoonFill: '#fde047',
	nightMoonBorder: '#ca8a04',
	nightMoonStar: '#fef08a',
	springCoilFill: '#94a3b8',
	springCoilBack: '#64748b',
	springCoilHighlight: '#e2e8f0',
	springCoilBorder: '#1e293b',
} as const
