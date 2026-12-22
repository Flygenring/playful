export type StarRacerPhase = 'start' | 'playing' | 'level-complete'

export type PedalAction = 'reverse' | 'forward' | 'hop'

export interface StarCollectible {
	readonly id: number
	readonly worldX: number
	readonly worldY: number
	readonly radius: number
	readonly isBonusArc: boolean
	bobPhase: number
	collected: boolean
}

export interface RacerCarState {
	worldX: number
	worldY: number
	velocityX: number
	velocityY: number
	wheelRotationRadians: number
	tiltRadians: number
	isGrounded: boolean
	isBoosting: boolean
}

export interface StarRacerPreferences {
	showHopControl: boolean
	gentleSpeed: boolean
	showConfetti: boolean
}

export interface StarRacerPalette {
	skyTop: string
	skyBottom: string
	hillFill: string
	hillTopRim: string
	hillBorder: string
	carBody: string
	carHighlight: string
	carWindow: string
	carBorder: string
	wheelTire: string
	wheelRim: string
	starFill: string
	starHighlight: string
	starBorder: string
	pedalFill: string
	pedalHighlight: string
	pedalBorder: string
	badgeOverlay: string
}
