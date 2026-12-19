export type RoundPhase = 'start' | 'countdown' | 'playing' | 'finished'

export interface SpeedTapPreferences {
	durationSeconds: number
	showCountdown: boolean
	showProgressRing: boolean
	allowScreenWideTap: boolean
	showRhythmGraph: boolean
	showMilestoneRanks: boolean
	showConfetti: boolean
}

export interface SpeedTapPalette {
	backdropTop: string
	backdropBottom: string
	accentPrimary: string
	accentBorder: string
	targetSurface: string
	targetText: string
	badgeSurface: string
	badgeText: string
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

export interface MilestoneRank {
	title: string
	detail: string
}
