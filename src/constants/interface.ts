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
 * Procedural SVG viewport and generation bounds.
 */
export const BACKDROP_VIEWBOX_WIDTH = 1200
export const BACKDROP_VIEWBOX_HEIGHT = 800
export const BACKDROP_HILL_SEGMENTS = 8
export const BACKDROP_CLOUD_COUNT = 5

/**
 * Lobby pagination and ambient backdrop scroll speeds.
 */
export const LOBBY_TILES_PER_PAGE = 6
export const LOBBY_TOTAL_PLACEHOLDER_GAMES = 9
export const LOBBY_BACKDROP_SCROLL_SPEED = 18
export const LOBBY_DEFAULT_SEED = 104
export const LOBBY_SWIPE_THRESHOLD_PIXELS = 44
export const LOBBY_SWIPE_EDGE_RESISTANCE = 0.28
export const LOBBY_SWIPE_MAX_DRAG_PIXELS = 140

