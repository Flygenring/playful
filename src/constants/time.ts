/**
 * Standard time conversion multipliers.
 */
export const MILLISECONDS_PER_SECOND = 1000
export const SECONDS_PER_MINUTE = 60
export const MILLISECONDS_PER_MINUTE = MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE

/**
 * Maximum frame delta cap (in seconds) to prevent physics tunnelling after tab switches.
 */
export const MAXIMUM_FRAME_DELTA_SECONDS = 0.1

/**
 * Interval (in milliseconds) for polling wall-clock progress during cooldown breaks.
 */
export const COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS = 1000
