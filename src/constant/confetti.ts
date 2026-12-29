import {COLOR_TOKENS} from './color/tokens'

export const CONFETTI_DEFAULT_BURST_COUNT = 6
export const CONFETTI_CELEBRATION_COUNT = 28
export const CONFETTI_MAXIMUM_PARTICLES = 180
export const CONFETTI_PARTICLE_SIZE_PIXELS = 40

export const CONFETTI_LAUNCH_SPEED = 8
export const CONFETTI_UPWARD_LIFT = 2.7
export const CONFETTI_GRAVITY = 0.18
export const CONFETTI_DRAG = 0.982
export const CONFETTI_FADE_RATE_PER_FRAME = 0.0085
export const CONFETTI_TARGET_FRAME_SECONDS = 1 / 60

export const CONFETTI_SHAPE_VARIANT_COUNT = 6

export const CONFETTI_SHAPE_PALETTE: ReadonlyArray<string> = Array.of(
	COLOR_TOKENS.white,
	COLOR_TOKENS.amberBase,
	COLOR_TOKENS.pinkBase,
	COLOR_TOKENS.skyBase,
	COLOR_TOKENS.greenBase,
	COLOR_TOKENS.orangeBase,
)
