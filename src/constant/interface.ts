import {MILLISECONDS_PER_SECOND} from './time'

/**
 * Parental gate interaction and challenge thresholds.
 */
export const PARENTAL_HOLD_DURATION_MILLISECONDS = 5 * MILLISECONDS_PER_SECOND
export const PARENTAL_CHALLENGE_MINIMUM_OPERAND = 4
export const PARENTAL_CHALLENGE_MAXIMUM_OPERAND = 15

/**
 * Session countdown warning threshold (in seconds).
 */
export const SESSION_CAUTION_THRESHOLD_SECONDS = 300
export const SESSION_WARNING_THRESHOLD_SECONDS = 60

/**
 * Maximum age (in seconds) of a saved mid-round game snapshot eligible for resume.
 */
export const GAME_RESUME_THRESHOLD_SECONDS = 30

/**
 * Responsive playfield scaling bounds for narrow viewports.
 */
export const STAGE_REFERENCE_SHORT_SIDE_PIXELS = 720
export const STAGE_MINIMUM_SCALE_FACTOR = 0.58

/**
 * Procedural SVG viewport and generation bounds.
 */
export const BACKDROP_VIEWBOX_WIDTH = 1200
export const BACKDROP_VIEWBOX_HEIGHT = 800
export const BACKDROP_HILL_SEGMENTS = 8
export const BACKDROP_DISTANT_HILL_BASE_RATIO = 0.54
export const BACKDROP_MIDGROUND_HILL_BASE_RATIO = 0.68
export const BACKDROP_FOREGROUND_HILL_BASE_RATIO = 0.82
export const BACKDROP_HILL_GENTLE_HANDLE_RATIO = 0.48
export const BACKDROP_HILL_STEEP_HANDLE_RATIO = 0.16
export const BACKDROP_HILL_EXTENDED_HANDLE_RATIO = 0.72
export const BACKDROP_CLOUD_COUNT = 5
export const BACKDROP_CLOUD_BASE_Y_RATIO = 0.12
export const BACKDROP_CLOUD_SPAN_Y_RATIO = 0.24
export const BACKDROP_CLOUD_MINIMUM_Y_RATIO = 0.08
export const BACKDROP_STAR_COUNT = 26
export const BACKDROP_STAR_MAXIMUM_Y = 340
export const BACKDROP_STAR_MINIMUM_RADIUS = 1.6
export const BACKDROP_STAR_RADIUS_RANGE = 2.2
export const BACKDROP_STAR_TWINKLE_CYCLE_SECONDS = 5

/**
 * Lobby pagination and ambient backdrop scroll speeds.
 */
export const LOBBY_TILES_PER_PAGE = 6
export const LOBBY_BACKDROP_SCROLL_SPEED = 24
export const LOBBY_DEFAULT_SEED = 104
export const LOBBY_SWIPE_THRESHOLD_PIXELS = 44
export const LOBBY_SWIPE_EDGE_RESISTANCE = 0.28
export const LOBBY_SWIPE_MAX_DRAG_PIXELS = 140

/**
 * Project repository and documentation links for the Technical Info tab.
 */
export const PROJECT_REPOSITORY_URL = 'https://github.com/Flygenring/playful'
export const PROJECT_ISSUES_URL = 'https://github.com/Flygenring/playful/issues?q=sort%3Aupdated-desc+is%3Aissue+state%3Aopen+'
export const PROJECT_NEW_GAME_GUIDE_URL = 'https://github.com/Flygenring/playful/blob/main/CONTRIBUTING.md#adding-a-new-mini-game'
export const PROJECT_TRANSLATION_GUIDE_URL = 'https://github.com/Flygenring/playful/blob/main/CONTRIBUTING.md#adding-a-new-language'
