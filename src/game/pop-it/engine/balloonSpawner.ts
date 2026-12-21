import {
	ACTIVE_BALLOON_LEVEL_OFFSET,
	BALLOON_SIZE_CONFIGURATIONS,
	BALLOONS_PER_LEVEL_MULTIPLIER,
	BUBBLE_SIZE_CONFIGURATIONS,
	FINALE_BALLOON_CONFIGURATION,
	FINALE_BUBBLE_CONFIGURATION,
	GENTLE_SPEED_MULTIPLIER,
	LEVEL_SPEED_SCALING_PER_LEVEL,
	MAXIMUM_LEVEL_SPEED_MULTIPLIER,
} from '../constant/balloon'
import {CONFETTI_SHAPE_PALETTE} from '../constant/confetti'
import {BALLOON_COLOR_SWATCHES, FINALE_BALLOON_SWATCH} from '../constant/palette'
import type {BalloonEntity, BalloonSizeTier, BubbleEntity} from '../types'

const STANDARD_SIZE_TIERS: ReadonlyArray<Exclude<BalloonSizeTier, 'finale'>> = Array.of(
	'small',
	'medium',
	'large',
)

export function computeLevelQuota(level: number): number {
	return Math.max(1, level) * BALLOONS_PER_LEVEL_MULTIPLIER
}

export function computeTargetActiveBalloons(level: number): number {
	const quota = computeLevelQuota(level)
	return Math.min(level + ACTIVE_BALLOON_LEVEL_OFFSET, quota - 1)
}

export function computeLevelSpeedMultiplier(level: number, gentleSpeed: boolean): number {
	const rawMultiplier = 1 + Math.max(0, level - 1) * LEVEL_SPEED_SCALING_PER_LEVEL
	const cappedMultiplier = Math.min(rawMultiplier, MAXIMUM_LEVEL_SPEED_MULTIPLIER)
	return gentleSpeed ? cappedMultiplier * GENTLE_SPEED_MULTIPLIER : cappedMultiplier
}

function createInnerConfettiDots(count: number, radius: number) {
	return Array.from({length: count}, (_, index) => {
		const angle = (index / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5
		const distance = radius * (0.2 + Math.random() * 0.42)
		const colorIndex = Math.floor(Math.random() * CONFETTI_SHAPE_PALETTE.length)
		return {
			offsetX: Math.cos(angle) * distance,
			offsetY: Math.sin(angle) * distance,
			color: CONFETTI_SHAPE_PALETTE.at(colorIndex) ?? '#ffffff',
		}
	})
}

export function createStandardBalloon(
	id: number,
	viewportWidth: number,
	viewportHeight: number,
	level: number,
	gentleSpeed: boolean,
): BalloonEntity {
	const tierIndex = Math.floor(Math.random() * STANDARD_SIZE_TIERS.length)
	const sizeTier = STANDARD_SIZE_TIERS.at(tierIndex) ?? 'medium'
	const configuration = BALLOON_SIZE_CONFIGURATIONS[sizeTier]
	const swatchIndex = Math.floor(Math.random() * BALLOON_COLOR_SWATCHES.length)
	const color = BALLOON_COLOR_SWATCHES.at(swatchIndex) ?? BALLOON_COLOR_SWATCHES[0]!

	const horizontalMargin = configuration.radius + 24
	const safeWidth = Math.max(horizontalMargin * 2 + 10, viewportWidth)
	const baseX = horizontalMargin + Math.random() * (safeWidth - horizontalMargin * 2)

	const speedMultiplier = computeLevelSpeedMultiplier(level, gentleSpeed)
	const baseSpeed =
		configuration.minSpeedPixelsPerSecond +
		Math.random() * (configuration.maxSpeedPixelsPerSecond - configuration.minSpeedPixelsPerSecond)

	return {
		id,
		sizeTier,
		points: configuration.points,
		radius: configuration.radius,
		color,
		confettiDots: createInnerConfettiDots(configuration.confettiDotCount, configuration.radius),
		baseX,
		x: baseX,
		y: viewportHeight + configuration.radius + Math.random() * 90,
		velocityY: baseSpeed * speedMultiplier,
		swayAmplitude: 16 + Math.random() * 18,
		swayFrequency: 1.4 + Math.random() * 1.1,
		swayPhase: Math.random() * Math.PI * 2,
	}
}

export function createFinaleBalloon(
	id: number,
	viewportWidth: number,
	viewportHeight: number,
	gentleSpeed: boolean,
): BalloonEntity {
	const baseX = Math.max(FINALE_BALLOON_CONFIGURATION.radius + 20, viewportWidth / 2)
	const speed = gentleSpeed
		? FINALE_BALLOON_CONFIGURATION.speedPixelsPerSecond * GENTLE_SPEED_MULTIPLIER
		: FINALE_BALLOON_CONFIGURATION.speedPixelsPerSecond

	return {
		id,
		sizeTier: 'finale',
		points: FINALE_BALLOON_CONFIGURATION.points,
		radius: FINALE_BALLOON_CONFIGURATION.radius,
		color: FINALE_BALLOON_SWATCH,
		confettiDots: createInnerConfettiDots(
			FINALE_BALLOON_CONFIGURATION.confettiDotCount,
			FINALE_BALLOON_CONFIGURATION.radius,
		),
		baseX,
		x: baseX,
		y: viewportHeight + FINALE_BALLOON_CONFIGURATION.radius + 30,
		velocityY: speed,
		swayAmplitude: 24,
		swayFrequency: 1.2,
		swayPhase: 0,
	}
}

export function createSoapBubble(
	id: number,
	viewportWidth: number,
	viewportHeight: number,
	level: number,
	gentleSpeed: boolean,
): BubbleEntity {
	const tierIndex = Math.floor(Math.random() * STANDARD_SIZE_TIERS.length)
	const sizeTier = STANDARD_SIZE_TIERS.at(tierIndex) ?? 'medium'
	const configuration = BUBBLE_SIZE_CONFIGURATIONS[sizeTier]

	const horizontalMargin = configuration.radius + 24
	const safeWidth = Math.max(horizontalMargin * 2 + 10, viewportWidth)
	const baseX = horizontalMargin + Math.random() * (safeWidth - horizontalMargin * 2)

	const speedMultiplier = computeLevelSpeedMultiplier(level, gentleSpeed)
	const baseSpeed =
		configuration.minSpeedPixelsPerSecond +
		Math.random() * (configuration.maxSpeedPixelsPerSecond - configuration.minSpeedPixelsPerSecond)

	return {
		id,
		sizeTier,
		radius: configuration.radius,
		points: configuration.points,
		baseX,
		x: baseX,
		y: viewportHeight + configuration.radius + Math.random() * 90,
		velocityY: baseSpeed * speedMultiplier,
		swayAmplitude: 20 + Math.random() * 20,
		swayFrequency: 1.6 + Math.random() * 1.1,
		swayPhase: Math.random() * Math.PI * 2,
	}
}

export function createFinaleBubble(
	id: number,
	viewportWidth: number,
	viewportHeight: number,
	gentleSpeed: boolean,
): BubbleEntity {
	const baseX = Math.max(FINALE_BUBBLE_CONFIGURATION.radius + 20, viewportWidth / 2)
	const speed = gentleSpeed
		? FINALE_BUBBLE_CONFIGURATION.speedPixelsPerSecond * GENTLE_SPEED_MULTIPLIER
		: FINALE_BUBBLE_CONFIGURATION.speedPixelsPerSecond

	return {
		id,
		sizeTier: 'finale',
		radius: FINALE_BUBBLE_CONFIGURATION.radius,
		points: FINALE_BUBBLE_CONFIGURATION.points,
		baseX,
		x: baseX,
		y: viewportHeight + FINALE_BUBBLE_CONFIGURATION.radius + 30,
		velocityY: speed,
		swayAmplitude: 24,
		swayFrequency: 1.2,
		swayPhase: 0,
	}
}
