export type TargetSizeTier = 'small' | 'medium' | 'large' | 'finale'

export type PopItGameMode = 'balloons' | 'bubbles'

export type PopItPhase = 'start' | 'playing' | 'level-complete'

export interface TargetColorSwatch {
	readonly fill: string
	readonly highlight: string
	readonly border: string
}

export interface FloatingTarget {
	readonly id: number
	readonly sizeTier: TargetSizeTier
	readonly points: number
	readonly radius: number
	baseX: number
	x: number
	y: number
	velocityY: number
	swayAmplitude: number
	swayFrequency: number
	swayPhase: number
}

export interface BalloonEntity extends FloatingTarget {
	readonly color: TargetColorSwatch
	readonly confettiDots: ReadonlyArray<{
		readonly offsetX: number
		readonly offsetY: number
		readonly color: string
	}>
}

export type BubbleEntity = FloatingTarget

export interface PopItPreferences {
	gameMode: PopItGameMode
	showConfetti: boolean
	gentleSpeed: boolean
}

export interface PopItPalette {
	backdropTop: string
	backdropBottom: string
	accentPrimary: string
	accentBorder: string
	surface: string
	surfaceText: string
	cardOverlay: string
}
