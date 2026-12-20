export interface BackdropPalette {
	skyTop: string
	skyBottom: string
	distantHill: string
	midgroundHill: string
	foregroundHill: string
	cloudFill: string
	accentStar: string
}

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night'
export type BackdropThemePreference = 'auto' | TimeOfDay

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

export interface CloudShape {
	id: string
	centerX: number
	centerY: number
	radius: number
	speedMultiplier: number
}

export interface BackdropSceneData {
	distantHillPath: string
	midgroundHillPath: string
	foregroundHillPath: string
	clouds: Array<CloudShape>
}

export interface ProceduralBackdropProps {
	seed?: number
	scrollDistance?: number
	palette?: BackdropPalette
}
