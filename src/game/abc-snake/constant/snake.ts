import type {SupportedLocale} from '@/type/locale'
import type {AbcSnakeMode, AbcSnakePreferences} from '../types'

export const STORAGE_KEY_ABC_SNAKE_PREFERENCES = 'playful.abcSnake.preferences.v1'
export const STORAGE_KEY_ABC_SNAKE_HIGH_SCORE = 'playful.abcSnake.highScore.v1'

export const ABC_SNAKE_MODES: ReadonlyArray<AbcSnakeMode> = Array.of(
	'letters',
	'numbers',
	'free-play',
)

export const ENGLISH_ALPHABET_SEQUENCE: ReadonlyArray<string> = Array.of(
	'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
	'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
)

export const DANISH_ALPHABET_SEQUENCE: ReadonlyArray<string> = Array.of(
	'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
	'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
	'Æ', 'Ø', 'Å',
)

export const NUMBER_SEQUENCE: ReadonlyArray<string> = Array.from(
	{length: 30},
	(_, index) => String(index + 1),
)

export function resolveSymbolSequence(
	mode: AbcSnakeMode,
	locale: SupportedLocale,
): ReadonlyArray<string> {
	if(mode === 'numbers') {
		return NUMBER_SEQUENCE
	}
	return locale === 'da-DK' ? DANISH_ALPHABET_SEQUENCE : ENGLISH_ALPHABET_SEQUENCE
}

export const INITIAL_SNAKE_SEGMENT_COUNT = 5
export const MAXIMUM_SNAKE_SEGMENT_COUNT = 26
export const SNAKE_HEAD_RADIUS_PIXELS = 40
export const SNAKE_BODY_RADIUS_PIXELS = 27
export const SNAKE_TAIL_MINIMUM_RADIUS_PIXELS = 9
export const SNAKE_SEGMENT_SPACING_PIXELS = 32
export const SNAKE_PATH_SAMPLE_STEP_PIXELS = 6

export const SNAKE_BASE_SPEED_PIXELS_PER_SECOND = 195
export const SNAKE_GENTLE_SPEED_MULTIPLIER = 0.65
export const SNAKE_TURN_RATE_RADIANS_PER_SECOND = 2.25
export const SNAKE_GENTLE_TURN_RATE_MULTIPLIER = 0.85
export const SNAKE_MOUTH_OPEN_DISTANCE_PIXELS = 165

export const ACTIVE_TARGET_BLOCK_COUNT = 4
export const TARGET_BLOCK_RADIUS_PIXELS = 36
export const TARGET_BLOCK_CHOMP_PADDING_PIXELS = 10
export const TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS = 152
export const TARGET_BLOCK_HEAD_CLEARANCE_PIXELS = 160
export const TARGET_BLOCK_STAGE_MARGIN_PIXELS = 68
export const TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS = 140
export const TARGET_BLOCK_PORTRAIT_TOP_HUD_CLEARANCE_PIXELS = 195
export const TARGET_BLOCK_PORTRAIT_BREAKPOINT_PIXELS = 720
export const TARGET_BLOCK_PEDAL_ZONE_WIDTH_PIXELS = 185
export const TARGET_BLOCK_PEDAL_ZONE_HEIGHT_PIXELS = 185
export const TARGET_BLOCK_NUDGE_SPEED_PIXELS_PER_SECOND = 210
export const TARGET_BLOCK_NUDGE_DRAG_PER_SECOND = 480

export const CHOMP_CONFETTI_BURST_COUNT = 8
export const SEQUENCE_COMPLETE_DURATION_SECONDS = 2.6

export const DEFAULT_ABC_SNAKE_PREFERENCES: AbcSnakePreferences = {
	gameMode: 'letters',
	gentleSpeed: false,
	showConfetti: true,
	highlightNextTarget: false,
	spawnBehindSnake: true,
}
