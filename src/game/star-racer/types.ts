import type {Component} from 'vue'
import type {BackdropPalette, BackdropSceneryVariant} from '@/type/graphics'

export type StarRacerPhase = 'start' | 'playing' | 'level-complete'

export type PedalAction = 'reverse' | 'forward' | 'hop'

export type VehicleType = 'car' | 'tractor' | 'monster-truck'

export type ObstacleSize = 'small' | 'big'

export type TrackObstacleKind =
	'traffic-cone' | 'tyre-mound'
	| 'hay-bale' | 'haystack'
	| 'oil-drum' | 'dirt-ramp'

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
	hitCount: number
	opacity: number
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

export interface VehicleState {
	worldX: number
	worldY: number
	velocityX: number
	velocityY: number
	launchSurgeTimer: number
	wheelRotationRadians: number
	tiltRadians: number
	wheeliePitchRadians: number
	wheeliePitchVelocity: number
	isGrounded: boolean
	isBoosting: boolean
	isRightingFlip: boolean
	rightingFlipAngularSpeed: number
	rightingFlipRemainingRadians: number
}

export interface VehicleWheeliePhysics {
	readonly torqueRate: number
	readonly launchTorqueRate: number
	readonly steepSlopeRadians: number
	readonly restoreStiffness: number
	readonly maximumPitchRadians: number
	readonly tippedBackRestRadians: number
}

export interface VehicleDefinition {
	readonly id: VehicleType
	readonly component: Component
	readonly previewViewBox: string
	readonly maxSpeedMultiplier: number
	readonly accelerationMultiplier: number
	readonly wheelRadiusPixels: number
	readonly terrainAmplitudeMultiplier: number
	readonly wheelie: VehicleWheeliePhysics | null
}

export interface VehicleWorldTheme {
	readonly sceneryVariant: BackdropSceneryVariant
	readonly backdropPalette: BackdropPalette
	readonly trackFill: string
	readonly trackBorder: string
	readonly trackKerbBase: string | null
	readonly trackKerbStripe: string | null
	readonly hudAccentBorder: string
	readonly hudAccentText: string
}

export interface StarRacerPreferences {
	vehicle: VehicleType
	showHopControl: boolean
	gentleSpeed: boolean
	showObstacles: boolean
}

export interface StarRacerPalette {
	skyTop: string
	skyBottom: string
	asphaltFill: string
	asphaltBorder: string
	kerbRed: string
	kerbWhite: string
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
	monsterBody: string
	monsterAccent: string
	monsterSuspension: string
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
	drumFill: string
	drumStripe: string
	dirtRampFill: string
	dirtRampHighlight: string
	dirtRampPlank: string
	springCoilFill: string
	springCoilBack: string
	springCoilHighlight: string
	springCoilBorder: string
	badgeOverlay: string
}
