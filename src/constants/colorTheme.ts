export interface BackdropPalette {
	skyTop: string
	skyBottom: string
	distantHill: string
	midgroundHill: string
	foregroundHill: string
	cloudFill: string
	accentStar: string
}

export interface InterfacePalette {
	surfacePrimary: string
	surfaceSecondary: string
	textPrimary: string
	textSecondary: string
	accentPrimary: string
	accentSuccess: string
	accentWarning: string
	overlayBackdrop: string
}

export interface ColorTheme {
	id: string
	backdrop: BackdropPalette
	interface: InterfacePalette
}

export const CALM_PASTEL_THEME: ColorTheme = {
	id: 'calm-pastel',
	backdrop: {
		skyTop: '#bae6fd',
		skyBottom: '#fef3c7',
		distantHill: '#a7f3d0',
		midgroundHill: '#6ee7b7',
		foregroundHill: '#34d399',
		cloudFill: '#ffffff',
		accentStar: '#fde047',
	},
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
