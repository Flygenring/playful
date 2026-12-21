import type {BalloonSizeTier, PopItPreferences} from '../types'

export const STORAGE_KEY_POP_IT_PREFERENCES = 'playful.popIt.preferences.v1'
export const STORAGE_KEY_POP_IT_HIGH_SCORE = 'playful.popIt.highScore.v1'

export const INITIAL_LEVEL = 1
export const BALLOONS_PER_LEVEL_MULTIPLIER = 15
export const ACTIVE_BALLOON_LEVEL_OFFSET = 3
export const LEVEL_CELEBRATION_DURATION_SECONDS = 1.6

export const BALLOON_HITBOX_MULTIPLIER = 1.15
export const BUBBLE_HITBOX_MULTIPLIER = 1.25
export const GENTLE_SPEED_MULTIPLIER = 0.65
export const LEVEL_SPEED_SCALING_PER_LEVEL = 0.05
export const MAXIMUM_LEVEL_SPEED_MULTIPLIER = 1.65

export const BALLOON_SIZE_CONFIGURATIONS: Record<
	Exclude<BalloonSizeTier, 'finale'>,
	{
		readonly radius: number
		readonly points: number
		readonly minSpeedPixelsPerSecond: number
		readonly maxSpeedPixelsPerSecond: number
		readonly confettiDotCount: number
	}
> = {
	small: {
		radius: 34,
		points: 3,
		minSpeedPixelsPerSecond: 135,
		maxSpeedPixelsPerSecond: 175,
		confettiDotCount: 3,
	},
	medium: {
		radius: 46,
		points: 2,
		minSpeedPixelsPerSecond: 105,
		maxSpeedPixelsPerSecond: 140,
		confettiDotCount: 4,
	},
	large: {
		radius: 58,
		points: 1,
		minSpeedPixelsPerSecond: 80,
		maxSpeedPixelsPerSecond: 110,
		confettiDotCount: 5,
	},
}

export const FINALE_BALLOON_CONFIGURATION = {
	radius: 86,
	points: 10,
	speedPixelsPerSecond: 72,
	confettiDotCount: 12,
} as const

export const BUBBLE_CONFIGURATION = {
	minRadius: 24,
	maxRadius: 36,
	points: 1,
	minSpeedPixelsPerSecond: 90,
	maxSpeedPixelsPerSecond: 130,
	spawnIntervalSeconds: 1.4,
	maxActiveBubbles: 6,
} as const

export const DEFAULT_POP_IT_PREFERENCES: PopItPreferences = {
	includeBubbles: true,
	showConfetti: true,
	gentleSpeed: false,
}
