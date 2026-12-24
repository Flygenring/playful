import type {Component} from 'vue'

export type StarRacerPhase = 'start' | 'playing' | 'level-complete'

export type PedalAction = 'reverse' | 'forward' | 'hop'

export type RacerVehicleType = 'car' | 'tractor'

export type ObstacleSize = 'small' | 'big'

export type TrackObstacleKind = 'traffic-cone' | 'tyre-mound' | 'hay-bale' | 'haystack'

export interface TrackObstacle {
	readonly id: number
	readonly kind: TrackObstacleKind
	readonly size: ObstacleSize
	readonly widthPixels: number
	readonly heightPixels: number
	worldX: number
	worldY: number
	offsetY: number
	velocityX: number
	velocityY: number
	rotationRadians: number
	angularVelocity: number
	tiltRadians: number
	bumpAssistCooldown: number
}

export interface ObstacleThemeDefinition {
	readonly small: {
		readonly kind: TrackObstacleKind
		readonly component: Component
		readonly widthPixels: number
		readonly heightPixels: number
	}
	readonly big: {
		readonly kind: TrackObstacleKind
		readonly component: Component
		readonly widthPixels: number
		readonly heightPixels: number
	}
}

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
	riseSpeedPixelsPerSecond: number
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
	showObstacles: boolean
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
	coneFill: string
	coneStripe: string
	tyreFill: string
	tyreHighlight: string
	hayFill: string
	hayHighlight: string
	hayBinding: string
	badgeOverlay: string
}
