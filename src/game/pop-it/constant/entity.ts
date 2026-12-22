import type {PopItGameMode, PopItPreferences, TargetSizeTier} from '../types'

export const STORAGE_KEY_POP_IT_PREFERENCES = 'playful.popIt.preferences.v1'
export const STORAGE_KEY_POP_IT_HIGH_SCORE = 'playful.popIt.highScore.v1'

export const POP_IT_GAME_MODES: ReadonlyArray<PopItGameMode> = Array.of('balloons', 'bubbles')

export const INITIAL_LEVEL = 1
export const TARGETS_PER_LEVEL_MULTIPLIER = 15
export const ACTIVE_TARGET_LEVEL_OFFSET = 3
export const LEVEL_CELEBRATION_DURATION_SECONDS = 1.6

export const BALLOON_HITBOX_MULTIPLIER = 1.15
export const BUBBLE_HITBOX_MULTIPLIER = 1.25
export const GENTLE_SPEED_MULTIPLIER = 0.65
export const LEVEL_SPEED_SCALING_PER_LEVEL = 0.05
export const MAXIMUM_LEVEL_SPEED_MULTIPLIER = 1.65

export const STANDARD_CONFETTI_BURST_COUNT = 6
export const FINALE_CONFETTI_BURST_COUNT = 26
export const BUBBLE_CONFETTI_BURST_COUNT = 3

export const BALLOON_SIZE_CONFIGURATIONS: Record<
	Exclude<TargetSizeTier, 'finale'>,
	{
		readonly radius: number
		readonly points: number
		readonly minSpeedPixelsPerSecond: number
		readonly maxSpeedPixelsPerSecond: number
		readonly confettiDotCount: number
	}
> = {
	small: {
		radius: 46,
		points: 3,
		minSpeedPixelsPerSecond: 135,
		maxSpeedPixelsPerSecond: 175,
		confettiDotCount: 3,
	},
	medium: {
		radius: 58,
		points: 2,
		minSpeedPixelsPerSecond: 105,
		maxSpeedPixelsPerSecond: 140,
		confettiDotCount: 4,
	},
	large: {
		radius: 70,
		points: 1,
		minSpeedPixelsPerSecond: 80,
		maxSpeedPixelsPerSecond: 110,
		confettiDotCount: 5,
	},
}

export const FINALE_BALLOON_CONFIGURATION = {
	radius: 96,
	points: 10,
	speedPixelsPerSecond: 72,
	confettiDotCount: 12,
} as const

export const BUBBLE_SIZE_CONFIGURATIONS: Record<
	Exclude<TargetSizeTier, 'finale'>,
	{
		readonly radius: number
		readonly points: number
		readonly minSpeedPixelsPerSecond: number
		readonly maxSpeedPixelsPerSecond: number
	}
> = {
	small: {
		radius: 42,
		points: 3,
		minSpeedPixelsPerSecond: 125,
		maxSpeedPixelsPerSecond: 165,
	},
	medium: {
		radius: 54,
		points: 2,
		minSpeedPixelsPerSecond: 95,
		maxSpeedPixelsPerSecond: 130,
	},
	large: {
		radius: 66,
		points: 1,
		minSpeedPixelsPerSecond: 75,
		maxSpeedPixelsPerSecond: 105,
	},
}

export const FINALE_BUBBLE_CONFIGURATION = {
	radius: 92,
	points: 10,
	speedPixelsPerSecond: 68,
} as const

export const DEFAULT_POP_IT_PREFERENCES: PopItPreferences = {
	gameMode: 'balloons',
	showConfetti: true,
	gentleSpeed: false,
}
