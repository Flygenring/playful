import type {Component} from 'vue'

export type StarRacerPhase = 'start' | 'playing' | 'level-complete'

export type PedalAction = 'reverse' | 'forward' | 'hop'

export type RacerVehicleType = 'car' | 'tractor'

export interface StarCollectible {
	readonly id: number
	readonly worldX: number
	readonly worldY: number
	readonly radius: number
	readonly isBonusArc: boolean
	bobPhase: number
	collected: boolean
}

export interface ExhaustSmokePuff {
	readonly id: number
	readonly worldX: number
	worldY: number
	radius: number
	opacity: number
	readonly riseSpeedPixelsPerSecond: number
}

export interface RacerCarState {
	worldX: number
	worldY: number
	velocityX: number
	velocityY: number
	wheelRotationRadians: number
	tiltRadians: number
	wheeliePitchRadians: number
	wheeliePitchVelocity: number
	isGrounded: boolean
	isBoosting: boolean
}

export interface VehicleWheeliePhysics {
	readonly torqueRate: number
	readonly steepSlopeRadians: number
	readonly restoreStiffness: number
	readonly tippedBackRestRadians: number
}

export interface VehicleDefinition {
	readonly id: RacerVehicleType
	readonly component: Component
	readonly previewViewBox: string
	readonly maxSpeedMultiplier: number
	readonly accelerationMultiplier: number
	readonly wheelRadiusPixels: number
	readonly wheelie: VehicleWheeliePhysics | null
}

export interface StarRacerPreferences {
	vehicle: RacerVehicleType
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
	tractorBody: string
	tractorCanopy: string
	tractorExhaust: string
	tractorSmoke: string
	starFill: string
	starHighlight: string
	starBorder: string
	pedalFill: string
	pedalHighlight: string
	pedalBorder: string
	badgeOverlay: string
}
