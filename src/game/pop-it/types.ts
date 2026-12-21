export type BalloonSizeTier = 'small' | 'medium' | 'large' | 'finale'

export type PopItGameMode = 'balloons' | 'bubbles'

export type PopItPhase = 'start' | 'playing' | 'level-complete'

export interface BalloonColorSwatch {
	readonly fill: string
	readonly highlight: string
	readonly border: string
}

export interface BalloonEntity {
	readonly id: number
	readonly sizeTier: BalloonSizeTier
	readonly points: number
	readonly radius: number
	readonly color: BalloonColorSwatch
	readonly confettiDots: ReadonlyArray<{
		readonly offsetX: number
		readonly offsetY: number
		readonly color: string
	}>
	baseX: number
	x: number
	y: number
	velocityY: number
	swayAmplitude: number
	swayFrequency: number
	swayPhase: number
}

export interface BubbleEntity {
	readonly id: number
	readonly sizeTier: BalloonSizeTier
	readonly radius: number
	readonly points: number
	baseX: number
	x: number
	y: number
	velocityY: number
	swayAmplitude: number
	swayFrequency: number
	swayPhase: number
}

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

export interface ConfettiParticle {
	x: number
	y: number
	velocityX: number
	velocityY: number
	rotation: number
	rotationSpeed: number
	swayPhase: number
	swaySpeed: number
	scale: number
	opacity: number
	fadeRate: number
	shapeIndex: number
	color: string
}
