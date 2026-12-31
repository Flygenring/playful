import type {Dimensions, PointCoordinates} from '@/type/common'
import {
	INITIAL_SNAKE_SEGMENT_COUNT,
	MAXIMUM_SNAKE_SEGMENT_COUNT,
	SNAKE_BASE_SPEED_PIXELS_PER_SECOND,
	SNAKE_BODY_RADIUS_PIXELS,
	SNAKE_GENTLE_SPEED_MULTIPLIER,
	SNAKE_GENTLE_TURN_RATE_MULTIPLIER,
	SNAKE_PATH_SAMPLE_STEP_PIXELS,
	SNAKE_SEGMENT_SPACING_PIXELS,
	SNAKE_TAIL_MINIMUM_RADIUS_PIXELS,
	SNAKE_TURN_RATE_RADIANS_PER_SECOND,
	TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS,
} from '../constant/snake'
import type {SnakeBodySegment, SnakePathPoint, SnakeState} from '../types'

const FULL_CIRCLE_RADIANS = Math.PI * 2

export function normalizeAngleRadians(angleRadians: number): number {
	let wrapped = angleRadians % FULL_CIRCLE_RADIANS
	if(wrapped > Math.PI) {
		wrapped -= FULL_CIRCLE_RADIANS
	} else if(wrapped <= -Math.PI) {
		wrapped += FULL_CIRCLE_RADIANS
	}
	return wrapped
}

export function steerHeadingTowardAngle(
	currentHeadingRadians: number,
	targetHeadingRadians: number,
	maximumTurnRadians: number,
): number {
	const angularDelta = normalizeAngleRadians(targetHeadingRadians - currentHeadingRadians)
	if(Math.abs(angularDelta) <= maximumTurnRadians) {
		return normalizeAngleRadians(targetHeadingRadians)
	}
	return normalizeAngleRadians(
		currentHeadingRadians + Math.sign(angularDelta) * maximumTurnRadians,
	)
}

export function sampleBodySegmentsFromPath(
	pathHistory: ReadonlyArray<SnakePathPoint>,
	segmentCount: number,
	slitherPhase = 0,
): Array<SnakeBodySegment> {
	const segments = new Array<SnakeBodySegment>()
	if(pathHistory.length === 0) {
		return segments
	}

	let accumulatedDistance = 0
	let targetSegmentIndex = 1
	let crossedWrapSincePreviousSegment = false

	for(let index = 0; index < pathHistory.length - 1 && targetSegmentIndex < segmentCount; index += 1) {
		const currentPoint = pathHistory.at(index)!
		const olderPoint = pathHistory.at(index + 1)!

		if(currentPoint.wrappedFromPrevious) {
			crossedWrapSincePreviousSegment = true
			accumulatedDistance += SNAKE_PATH_SAMPLE_STEP_PIXELS
			continue
		}

		const stepDistance = Math.hypot(
			currentPoint.x - olderPoint.x,
			currentPoint.y - olderPoint.y,
		)
		if(stepDistance <= 0.001) {
			continue
		}

		while(
			targetSegmentIndex < segmentCount &&
			accumulatedDistance + stepDistance >= targetSegmentIndex * SNAKE_SEGMENT_SPACING_PIXELS
			) {
			const neededDistance = targetSegmentIndex * SNAKE_SEGMENT_SPACING_PIXELS - accumulatedDistance
			const interpolationRatio = Math.max(0, Math.min(1, neededDistance / stepDistance))
			const progressRatio = targetSegmentIndex / Math.max(1, segmentCount - 1)
			const taperedRadius =
				SNAKE_BODY_RADIUS_PIXELS -
				(SNAKE_BODY_RADIUS_PIXELS - SNAKE_TAIL_MINIMUM_RADIUS_PIXELS) * Math.pow(progressRatio, 1.35)

			const tangentX = currentPoint.x - olderPoint.x
			const tangentY = currentPoint.y - olderPoint.y
			const normalX = -tangentY / stepDistance
			const normalY = tangentX / stepDistance
			const waveAmplitude = 6 + Math.sin(progressRatio * Math.PI) * 16
			const slitherOffset = Math.sin(slitherPhase - targetSegmentIndex * 1.15) * waveAmplitude

			segments.push({
				x: currentPoint.x + (olderPoint.x - currentPoint.x) * interpolationRatio + normalX * slitherOffset,
				y: currentPoint.y + (olderPoint.y - currentPoint.y) * interpolationRatio + normalY * slitherOffset,
				radius: Number(taperedRadius.toFixed(1)),
				hasSpot: targetSegmentIndex % 2 === 1,
				isWrappedBreak: crossedWrapSincePreviousSegment,
			})
			crossedWrapSincePreviousSegment = false
			targetSegmentIndex += 1
		}

		accumulatedDistance += stepDistance
	}

	return segments
}

export function createInitialSnakeState(
	stageDimensions: Dimensions,
	segmentCount = INITIAL_SNAKE_SEGMENT_COUNT,
): SnakeState {
	const startX = stageDimensions.width * 0.5
	const startY = Math.max(
		TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS + 60,
		stageDimensions.height * 0.55,
	)
	const safeSegmentCount = Math.min(
		MAXIMUM_SNAKE_SEGMENT_COUNT,
		Math.max(2, segmentCount),
	)
	const requiredLength = safeSegmentCount * SNAKE_SEGMENT_SPACING_PIXELS + 40
	const sampleCount = Math.ceil(requiredLength / SNAKE_PATH_SAMPLE_STEP_PIXELS) + 2

	const pathHistory = Array.from({length: sampleCount}, (_, index) => ({
		x: startX - index * SNAKE_PATH_SAMPLE_STEP_PIXELS,
		y: startY,
		wrappedFromPrevious: false,
	}))

	return {
		headX: startX,
		headY: startY,
		headingRadians: 0,
		segmentCount: safeSegmentCount,
		slitherPhase: 0,
		mouthOpenRatio: 0,
		chompTimer: 0,
		secondsSinceLastChomp: 0,
		pathHistory,
		segments: sampleBodySegmentsFromPath(pathHistory, safeSegmentCount),
		swallowedBlocks: new Array(),
	}
}

export interface SnakeMovementStepParameters {
	readonly snake: SnakeState
	readonly stageDimensions: Dimensions
	readonly pointerTarget: PointCoordinates | null
	readonly keyboardTurnDirection: -1 | 0 | 1
	readonly gentleSpeed: boolean
	readonly deltaSeconds: number
}

export function stepSnakeMovement(parameters: SnakeMovementStepParameters): void {
	const {
		snake,
		stageDimensions,
		pointerTarget,
		keyboardTurnDirection,
		gentleSpeed,
		deltaSeconds,
	} = parameters

	const turnRate =
		SNAKE_TURN_RATE_RADIANS_PER_SECOND *
		(gentleSpeed ? SNAKE_GENTLE_TURN_RATE_MULTIPLIER : 1)
	const maximumTurn = turnRate * deltaSeconds

	if(keyboardTurnDirection !== 0) {
		snake.headingRadians = normalizeAngleRadians(
			snake.headingRadians + keyboardTurnDirection * maximumTurn,
		)
	} else if(pointerTarget) {
		const deltaX = pointerTarget.x - snake.headX
		const deltaY = pointerTarget.y - snake.headY
		if(Math.hypot(deltaX, deltaY) > 12) {
			const desiredHeading = Math.atan2(deltaY, deltaX)
			snake.headingRadians = steerHeadingTowardAngle(
				snake.headingRadians,
				desiredHeading,
				maximumTurn,
			)
		}
	}

	const speed = SNAKE_BASE_SPEED_PIXELS_PER_SECOND * (gentleSpeed ? SNAKE_GENTLE_SPEED_MULTIPLIER : 1)
	const travelDistance = speed * deltaSeconds
	snake.slitherPhase += deltaSeconds * 6.5
	snake.secondsSinceLastChomp += deltaSeconds

	let nextX = snake.headX + Math.cos(snake.headingRadians) * travelDistance
	let nextY = snake.headY + Math.sin(snake.headingRadians) * travelDistance
	let didWrap = false

	const stageWidth = Math.max(1, stageDimensions.width)
	const stageHeight = Math.max(1, stageDimensions.height)

	if(nextX < 0) {
		nextX = ((nextX % stageWidth) + stageWidth) % stageWidth
		didWrap = true
	} else if(nextX >= stageWidth) {
		nextX = nextX % stageWidth
		didWrap = true
	}

	if(nextY < 0) {
		nextY = ((nextY % stageHeight) + stageHeight) % stageHeight
		didWrap = true
	} else if(nextY >= stageHeight) {
		nextY = nextY % stageHeight
		didWrap = true
	}

	snake.headX = nextX
	snake.headY = nextY

	const latestPoint = snake.pathHistory.at(0)
	const movedSinceSample = latestPoint
		? Math.hypot(nextX - latestPoint.x, nextY - latestPoint.y)
		: SNAKE_PATH_SAMPLE_STEP_PIXELS

	if(didWrap || movedSinceSample >= SNAKE_PATH_SAMPLE_STEP_PIXELS) {
		snake.pathHistory.unshift({
			x: nextX,
			y: nextY,
			wrappedFromPrevious: didWrap,
		})

		const maximumSamples =
			Math.ceil(
				((MAXIMUM_SNAKE_SEGMENT_COUNT + 2) * SNAKE_SEGMENT_SPACING_PIXELS) /
				SNAKE_PATH_SAMPLE_STEP_PIXELS,
			) + 6
		if(snake.pathHistory.length > maximumSamples) {
			snake.pathHistory.length = maximumSamples
		}
	}

	snake.segments = sampleBodySegmentsFromPath(snake.pathHistory, snake.segmentCount, snake.slitherPhase)
}
