import type {SpeedTapPreferences} from '../types'

export const STORAGE_KEY_SPEED_TAP_PREFERENCES = 'playful.speedTap.preferences.v1'
export const STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX = 'playful.speedTap.highScore'

export const ROUND_DURATION_CHOICES_SECONDS = Array.of(5, 10, 30, -1)
export const DEFAULT_ROUND_DURATION_SECONDS = 5
export const MINIMUM_RECORDED_ROUND_SECONDS = 0.1

export const COUNTDOWN_START_VALUE = 3
export const COUNTDOWN_STEP_SECONDS = 0.65

export const SPARKLINE_BUCKET_SECONDS = 0.5
export const SPARKLINE_LIVE_WINDOW_SECONDS = 30
export const SPARKLINE_VIEWBOX_WIDTH = 340
export const SPARKLINE_VIEWBOX_HEIGHT = 52
export const SPARKLINE_PADDING_X = 6
export const SPARKLINE_PADDING_Y = 6

export const PROGRESS_RING_RADIUS = 124
export const PROGRESS_RING_CENTER = 130
export const PROGRESS_RING_VIEWBOX_SIZE = 260

export const STAR_TARGET_SCORE = 88
export const SUPER_FAST_TAPS_PER_SECOND_THRESHOLD = 35
export const EXPRESS_TIER_MINIMUM_SCORE = 61
export const STEADY_TIER_MINIMUM_SCORE = 31

export const DEFAULT_SPEED_TAP_PREFERENCES: SpeedTapPreferences = {
	durationSeconds: DEFAULT_ROUND_DURATION_SECONDS,
	showCountdown: true,
	showProgressRing: true,
	allowScreenWideTap: true,
	showRhythmGraph: true,
	showMilestoneRanks: true,
	showConfetti: true,
}
