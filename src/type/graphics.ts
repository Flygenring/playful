export interface BackdropPalette {
	skyTop: string
	skyBottom: string
	distantHill: string
	midgroundHill: string
	foregroundHill: string
	cloudFill: string
	accentStar: string
	treeTrunk?: string
	treeCanopy?: string
	cowBody?: string
	cowSpot?: string
	cowMuzzle?: string
}

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night'
export type BackdropThemePreference = 'auto' | TimeOfDay
export type BackdropSceneryVariant = 'countryside' | 'race-circuit'

export interface InterfacePalette {
	surfacePrimary: string
	surfaceSecondary: string
	surfaceSubtle: string
	borderSubtle: string
	borderControl: string
	textPrimary: string
	textSecondary: string
	textMuted: string
	accentPrimary: string
	accentPrimaryDark: string
	accentPrimarySoft: string
	accentSuccess: string
	accentWarning: string
	accentDanger: string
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

export interface StarShape {
	id: string
	centerX: number
	centerY: number
	radius: number
	twinkleDelaySeconds: number
}

export interface BackdropTree {
	id: string
	x: number
	y: number
	scale: number
}

export interface BackdropCow {
	id: string
	x: number
	y: number
	scale: number
	facingDirection: 1 | -1
}

export interface BackdropSceneData {
	distantHillPath: string
	midgroundHillPath: string
	foregroundHillPath: string
	clouds: Array<CloudShape>
	stars: Array<StarShape>
	midgroundTrees: Array<BackdropTree>
	midgroundCows: Array<BackdropCow>
	foregroundTrees: Array<BackdropTree>
	foregroundCows: Array<BackdropCow>
}

export interface ProceduralBackdropProps {
	seed?: number
	scrollDistance?: number
	palette?: BackdropPalette
	timeOfDay?: TimeOfDay
	sceneryVariant?: BackdropSceneryVariant
	elevationRatio?: number
}
