import type {StarRacerPreferences} from '../types'

export const STORAGE_KEY_STAR_RACER_PREFERENCES = 'playful.starRacer.preferences.v1'
export const STORAGE_KEY_STAR_RACER_HIGH_SCORE = 'playful.starRacer.highScore.v1'

export const INITIAL_LEVEL = 1
export const STARS_PER_LEVEL_MULTIPLIER = 12
export const LEVEL_CELEBRATION_DURATION_SECONDS = 1.7

export const TRACK_BASE_GROUND_Y = 560
export const TRACK_VIEWBOX_WIDTH = 1200
export const TRACK_VIEWBOX_HEIGHT = 800
export const TRACK_SAMPLE_STEP_PIXELS = 16
export const TRACK_HORIZONTAL_OVERSCAN_PIXELS = 400
export const CAR_SCREEN_ANCHOR_RATIO = 0.28

export const CAR_SCALE = 2
export const CAR_WHEEL_RADIUS_PIXELS = 34
export const CAR_COLLISION_CENTER_OFFSET_Y = 74
export const CAR_COLLISION_RADIUS_PIXELS = 96
export const STAR_COLLECTIBLE_RADIUS_PIXELS = 30
export const STAR_COLLECTION_CONFETTI_COUNT = 6

export const FORWARD_MAX_SPEED_PIXELS_PER_SECOND = 560
export const REVERSE_MAX_SPEED_PIXELS_PER_SECOND = -320
export const ACCELERATION_PIXELS_PER_SECOND_SQ = 920
export const COAST_DECELERATION_PIXELS_PER_SECOND_SQ = 460
export const SLOPE_GRAVITY_INFLUENCE = 280
export const UPHILL_MINIMUM_ASSIST_SPEED = 115

export const HOP_IMPULSE_PIXELS_PER_SECOND = -520
export const GRAVITY_PIXELS_PER_SECOND_SQ = 1280
export const GENTLE_SPEED_SCALE = 0.68

export const STAR_CLUSTER_SPACING_PIXELS = 340
export const STAR_TRAIL_COUNT = 3
export const STAR_TRAIL_STEP_PIXELS = 88
export const STAR_GROUND_CLEARANCE_PIXELS = 76
export const STAR_ARC_EXTRA_HEIGHT_PIXELS = 195
export const STAR_SPAWN_AHEAD_PIXELS = 1400
export const STAR_DESPAWN_BEHIND_PIXELS = 600

export const DEFAULT_STAR_RACER_PREFERENCES: StarRacerPreferences = {
	showHopControl: true,
	gentleSpeed: false,
	showConfetti: true,
}
