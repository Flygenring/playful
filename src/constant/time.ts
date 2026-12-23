/**
 * Standard time conversion multipliers.
 */
export const MILLISECONDS_PER_SECOND = 1000
export const SECONDS_PER_MINUTE = 60
export const MINUTES_PER_HOUR = 60
export const MILLISECONDS_PER_MINUTE = MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE

/**
 * Maximum frame delta cap (in seconds) to prevent physics tunnelling after tab switches.
 */
export const MAXIMUM_FRAME_DELTA_SECONDS = 0.1

/**
 * Interval (in milliseconds) for polling wall-clock progress during cooldown breaks.
 */
export const COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS = 1000

/**
 * Local hour boundaries (24-hour clock) for automatic time-of-day backdrop themes.
 */
export const MORNING_START_HOUR = 6
export const DAY_START_HOUR = 10
export const EVENING_START_HOUR = 17
export const NIGHT_START_HOUR = 20
