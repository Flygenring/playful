import type {Dimensions, PointCoordinates} from '@/type/common'
import {TARGET_BLOCK_SWATCHES} from '../constant/palette'
import {
	ACTIVE_TARGET_BLOCK_COUNT,
	MAXIMUM_SNAKE_SEGMENT_COUNT,
	SNAKE_HEAD_RADIUS_PIXELS,
	SNAKE_MOUTH_OPEN_DISTANCE_PIXELS,
	TARGET_BLOCK_CHOMP_PADDING_PIXELS,
	TARGET_BLOCK_HEAD_CLEARANCE_PIXELS,
	TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS,
	TARGET_BLOCK_NUDGE_DRAG_PER_SECOND,
	TARGET_BLOCK_NUDGE_SPEED_PIXELS_PER_SECOND,
	TARGET_BLOCK_PEDAL_ZONE_HEIGHT_PIXELS,
	TARGET_BLOCK_PEDAL_ZONE_WIDTH_PIXELS,
	TARGET_BLOCK_PORTRAIT_BREAKPOINT_PIXELS,
	TARGET_BLOCK_PORTRAIT_TOP_HUD_CLEARANCE_PIXELS,
	TARGET_BLOCK_RADIUS_PIXELS,
	TARGET_BLOCK_STAGE_MARGIN_PIXELS,
	TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS,
} from '../constant/snake'
import type {AbcSnakeMode, SnakeState, TargetBlock} from '../types'

const FULL_CIRCLE_RADIANS = Math.PI * 2
const SWALLOW_PROGRESS_PER_SECOND = 0.63

export function resolvePlayableBlockBounds(stageDimensions: Dimensions): {
	minX: number
	maxX: number
	minY: number
	maxY: number
} {
	const isPortraitOrNarrow =
		stageDimensions.width <= TARGET_BLOCK_PORTRAIT_BREAKPOINT_PIXELS ||
		stageDimensions.height > stageDimensions.width
	const topHudClearance = isPortraitOrNarrow
		? TARGET_BLOCK_PORTRAIT_TOP_HUD_CLEARANCE_PIXELS
		: TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS

	const minX = TARGET_BLOCK_STAGE_MARGIN_PIXELS
	const maxX = Math.max(minX + 20, stageDimensions.width - TARGET_BLOCK_STAGE_MARGIN_PIXELS)
	const minY = Math.max(TARGET_BLOCK_STAGE_MARGIN_PIXELS, topHudClearance)
	const maxY = Math.max(minY + 20, stageDimensions.height - TARGET_BLOCK_STAGE_MARGIN_PIXELS)

	return {minX, maxX, minY, maxY}
}

export function isPointInsideControlPedalZone(
	point: PointCoordinates,
	stageDimensions: Dimensions,
): boolean {
	const pedalTopY = stageDimensions.height - TARGET_BLOCK_PEDAL_ZONE_HEIGHT_PIXELS
	if(point.y < pedalTopY) {
		return false
	}
	const isInsideLeftPedal = point.x <= TARGET_BLOCK_PEDAL_ZONE_WIDTH_PIXELS
	const isInsideRightPedal = point.x >= stageDimensions.width - TARGET_BLOCK_PEDAL_ZONE_WIDTH_PIXELS
	return isInsideLeftPedal || isInsideRightPedal
}

function measureNearestBlockDistance(
	point: PointCoordinates,
	existingBlocks: ReadonlyArray<TargetBlock>,
): number {
	let nearestDistance = Number.POSITIVE_INFINITY
	for(const block of existingBlocks) {
		const distance = Math.hypot(point.x - block.x, point.y - block.y)
		if(distance < nearestDistance) {
			nearestDistance = distance
		}
	}
	return nearestDistance
}

export function findOpenBlockPosition(
	stageDimensions: Dimensions,
	existingBlocks: ReadonlyArray<TargetBlock>,
	snake: SnakeState,
): PointCoordinates {
	const {minX, maxX, minY, maxY} = resolvePlayableBlockBounds(stageDimensions)

	let bestCandidate: PointCoordinates = {
		x: (minX + maxX) * 0.5,
		y: (minY + maxY) * 0.5,
	}
	let bestMinimumClearance = -1

	for(let attempt = 0; attempt < 48; attempt += 1) {
		const candidateX = minX + Math.random() * (maxX - minX)
		const candidateY = minY + Math.random() * (maxY - minY)

		if(isPointInsideControlPedalZone({x: candidateX, y: candidateY}, stageDimensions)) {
			continue
		}

		const headDistance = Math.hypot(candidateX - snake.headX, candidateY - snake.headY)
		const nearestBlockDistance = measureNearestBlockDistance(
			{x: candidateX, y: candidateY},
			existingBlocks,
		)

		const isClearOfHead = headDistance >= TARGET_BLOCK_HEAD_CLEARANCE_PIXELS
		const isClearOfBlocks = nearestBlockDistance >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS
		if(isClearOfHead && isClearOfBlocks) {
			return {x: candidateX, y: candidateY}
		}

		const score = Math.min(headDistance, nearestBlockDistance)
		if(score > bestMinimumClearance) {
			bestMinimumClearance = score
			bestCandidate = {x: candidateX, y: candidateY}
		}
	}

	return bestCandidate
}

/**
 * Resolves a spawn coordinate just behind the midpoint of the snake's body,
 * clamped safely inside the HUD- and pedal-free playable meadow bounds while
 * maintaining at least two block widths of clearance from existing blocks.
 */
export function resolveSnakeTailDropPosition(
	snake: SnakeState,
	stageDimensions: Dimensions,
	existingBlocks: ReadonlyArray<TargetBlock> = new Array<TargetBlock>(),
): PointCoordinates {
	const segmentCount = snake.segments.length
	const anchorIndex = Math.max(0, Math.floor(segmentCount * 0.5))
	const anchorSegment =
		snake.segments.at(anchorIndex) ??
		snake.segments.at(-1) ??
		{x: snake.headX, y: snake.headY, radius: 14, hasSpot: false, isWrappedBreak: false}
	const precedingSegment =
		snake.segments.at(Math.max(0, anchorIndex - 1)) ??
		snake.segments.at(-2) ??
		{x: snake.headX, y: snake.headY, radius: 20, hasSpot: false, isWrappedBreak: false}

	const backwardAngle = Math.atan2(
		anchorSegment.y - precedingSegment.y,
		anchorSegment.x - precedingSegment.x,
	)
	const dropDistance = anchorSegment.radius + TARGET_BLOCK_RADIUS_PIXELS + 10
	const {minX, maxX, minY, maxY} = resolvePlayableBlockBounds(stageDimensions)

	function clampToPlayableArea(rawX: number, rawY: number): PointCoordinates {
		const clampedX = Math.min(maxX, Math.max(minX, rawX))
		const clampedY = Math.min(maxY, Math.max(minY, rawY))
		if(isPointInsideControlPedalZone({x: clampedX, y: clampedY}, stageDimensions)) {
			return {
				x: clampedX,
				y: Math.max(minY, stageDimensions.height - TARGET_BLOCK_PEDAL_ZONE_HEIGHT_PIXELS - 16),
			}
		}
		return {x: clampedX, y: clampedY}
	}

	const primaryCandidate = clampToPlayableArea(
		anchorSegment.x + Math.cos(backwardAngle) * dropDistance,
		anchorSegment.y + Math.sin(backwardAngle) * dropDistance,
	)

	if(measureNearestBlockDistance(primaryCandidate, existingBlocks) >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS) {
		return primaryCandidate
	}

	// Fan outward around the mid-body anchor to preserve two-block-width separation
	const angleOffsets = Array.of(0.45, -0.45, 0.9, -0.9, 1.35, -1.35, Math.PI)
	const radiusSteps = Array.of(dropDistance, dropDistance + 55, dropDistance + 110)

	let bestFallback = primaryCandidate
	let bestClearance = measureNearestBlockDistance(primaryCandidate, existingBlocks)

	for(const radius of radiusSteps) {
		for(const offset of angleOffsets) {
			const candidate = clampToPlayableArea(
				anchorSegment.x + Math.cos(backwardAngle + offset) * radius,
				anchorSegment.y + Math.sin(backwardAngle + offset) * radius,
			)
			const clearance = measureNearestBlockDistance(candidate, existingBlocks)
			if(clearance >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS) {
				return candidate
			}
			if(clearance > bestClearance) {
				bestClearance = clearance
				bestFallback = candidate
			}
		}
	}

	return bestFallback
}

export function replenishTargetBlocks(parameters: {
	readonly blocks: Array<TargetBlock>
	readonly sequence: ReadonlyArray<string>
	readonly nextTargetIndex: number
	readonly mode: AbcSnakeMode
	readonly stageDimensions: Dimensions
	readonly snake: SnakeState
	readonly nextBlockId: number
	readonly spawnBehindSnake?: boolean
	readonly onBlockSpawned?: (position: PointCoordinates) => void
}): number {
	const {
		blocks,
		sequence,
		nextTargetIndex,
		mode,
		stageDimensions,
		snake,
		spawnBehindSnake = false,
		onBlockSpawned,
	} = parameters
	let currentBlockId = parameters.nextBlockId

	const remainingCount =
		mode === 'free-play'
			? ACTIVE_TARGET_BLOCK_COUNT
			: Math.min(ACTIVE_TARGET_BLOCK_COUNT, sequence.length - nextTargetIndex)

	const existingSequenceIndices = new Set(blocks.map((block) => block.sequenceIndex))

	if(mode === 'free-play') {
		while(blocks.length < remainingCount) {
			const randomIndex = Math.floor(Math.random() * sequence.length)
			const symbol = sequence.at(randomIndex) ?? 'A'
			const swatch = TARGET_BLOCK_SWATCHES.at(currentBlockId % TARGET_BLOCK_SWATCHES.length)!
			const position = spawnBehindSnake
				? resolveSnakeTailDropPosition(snake, stageDimensions, blocks)
				: findOpenBlockPosition(stageDimensions, blocks, snake)

			blocks.push({
				id: currentBlockId++,
				symbol,
				sequenceIndex: randomIndex,
				color: swatch,
				x: position.x,
				y: position.y,
				velocityX: 0,
				velocityY: 0,
				bobPhase: Math.random() * FULL_CIRCLE_RADIANS,
				tiltDegrees: currentBlockId % 2 === 0 ? -10 : 9,
			})
			if(spawnBehindSnake) {
				onBlockSpawned?.(position)
			}
		}
		return currentBlockId
	}

	for(let offset = 0; offset < remainingCount; offset += 1) {
		const candidateSequenceIndex = nextTargetIndex + offset
		if(existingSequenceIndices.has(candidateSequenceIndex)) {
			continue
		}
		const symbol = sequence.at(candidateSequenceIndex)
		if(!symbol) {
			continue
		}
		const swatch = TARGET_BLOCK_SWATCHES.at(candidateSequenceIndex % TARGET_BLOCK_SWATCHES.length)!
		const position = spawnBehindSnake
			? resolveSnakeTailDropPosition(snake, stageDimensions, blocks)
			: findOpenBlockPosition(stageDimensions, blocks, snake)
		blocks.push({
			id: currentBlockId++,
			symbol,
			sequenceIndex: candidateSequenceIndex,
			color: swatch,
			x: position.x,
			y: position.y,
			velocityX: 0,
			velocityY: 0,
			bobPhase: offset * 0.85,
			tiltDegrees: currentBlockId % 2 === 0 ? -10 : 9,
		})
		if(spawnBehindSnake) {
			onBlockSpawned?.(position)
		}
	}
	return currentBlockId
}

export interface BlockInteractionResult {
	readonly chompedBlock: TargetBlock | null
	readonly didNudgeWrongBlock: boolean
	readonly completedSwallowCount: number
}

export function stepTargetBlocksAndCollisions(parameters: {
	readonly blocks: Array<TargetBlock>
	readonly snake: SnakeState
	readonly nextTargetIndex: number
	readonly mode: AbcSnakeMode
	readonly stageDimensions: Dimensions
	readonly deltaSeconds: number
}): BlockInteractionResult {
	const {
		blocks,
		snake,
		nextTargetIndex,
		mode,
		stageDimensions,
		deltaSeconds,
	} = parameters
	let nearestValidDistance = Number.POSITIVE_INFINITY
	let chompedBlock: TargetBlock | null = null
	let didNudgeWrongBlock = false
	let completedSwallowCount = 0
	const {minX, maxX, minY, maxY} = resolvePlayableBlockBounds(stageDimensions)

	if(snake.chompTimer > 0) {
		snake.chompTimer = Math.max(0, snake.chompTimer - deltaSeconds)
	}

	for(let index = snake.swallowedBlocks.length - 1; index >= 0; index -= 1) {
		const swallowed = snake.swallowedBlocks.at(index)
		if(!swallowed) {
			continue
		}
		swallowed.progress += deltaSeconds * SWALLOW_PROGRESS_PER_SECOND
		if(swallowed.progress >= 1) {
			snake.swallowedBlocks.splice(index, 1)
			completedSwallowCount += 1
		}
	}

	for(let index = blocks.length - 1; index >= 0; index -= 1) {
		const block = blocks.at(index)
		if(!block) {
			continue
		}
		block.bobPhase += deltaSeconds * 2.8
		if(Math.abs(block.velocityX) > 0.5 || Math.abs(block.velocityY) > 0.5) {
			const nextX = Math.min(maxX, Math.max(minX, block.x + block.velocityX * deltaSeconds))
			const nextY = Math.min(maxY, Math.max(minY, block.y + block.velocityY * deltaSeconds))
			if(!isPointInsideControlPedalZone({x: nextX, y: nextY}, stageDimensions)) {
				block.x = nextX
				block.y = nextY
			} else {
				block.velocityX = 0
				block.velocityY = 0
			}
			const speed = Math.hypot(block.velocityX, block.velocityY)
			const nextSpeed = Math.max(0, speed - TARGET_BLOCK_NUDGE_DRAG_PER_SECOND * deltaSeconds)
			const scale = speed > 0 ? nextSpeed / speed : 0
			block.velocityX *= scale
			block.velocityY *= scale
		}
		const deltaX = block.x - snake.headX
		const deltaY = block.y - snake.headY
		const distance = Math.hypot(deltaX, deltaY)
		const isTargetValid = mode === 'free-play' || block.sequenceIndex === nextTargetIndex
		if(isTargetValid && distance < nearestValidDistance) {
			nearestValidDistance = distance
		}
		const chompThreshold =
			SNAKE_HEAD_RADIUS_PIXELS + TARGET_BLOCK_RADIUS_PIXELS + TARGET_BLOCK_CHOMP_PADDING_PIXELS
		if(distance <= chompThreshold) {
			if(isTargetValid && chompedBlock === null) {
				chompedBlock = block
				blocks.splice(index, 1)
				snake.segmentCount = Math.min(MAXIMUM_SNAKE_SEGMENT_COUNT, snake.segmentCount + 1)
				snake.chompTimer = 0.42
				snake.swallowedBlocks.push({
					id: block.id,
					symbol: block.symbol,
					color: block.color,
					startX: block.x,
					startY: block.y,
					progress: 0,
				})
			} else if(!isTargetValid) {
				const pushAngle = distance > 0.1 ? Math.atan2(deltaY, deltaX) : snake.headingRadians
				const overlap = chompThreshold - distance + 6
				block.x = Math.min(maxX, Math.max(minX, block.x + Math.cos(pushAngle) * overlap))
				block.y = Math.min(maxY, Math.max(minY, block.y + Math.sin(pushAngle) * overlap))
				block.velocityX = Math.cos(pushAngle) * TARGET_BLOCK_NUDGE_SPEED_PIXELS_PER_SECOND
				block.velocityY = Math.sin(pushAngle) * TARGET_BLOCK_NUDGE_SPEED_PIXELS_PER_SECOND
				didNudgeWrongBlock = true
			}
		}
	}

	if(snake.chompTimer > 0) {
		const biteProgress = 1 - snake.chompTimer / 0.42
		snake.mouthOpenRatio =
			biteProgress < 0.55
				? Math.min(1.25, 0.75 + (biteProgress / 0.55) * 0.5)
				: Math.max(0, 1.25 * (1 - (biteProgress - 0.55) / 0.45))
	} else {
		const idleNibble = Math.max(0, Math.sin(snake.slitherPhase * 0.72)) * 0.34
		const proximityOpen =
			nearestValidDistance < SNAKE_MOUTH_OPEN_DISTANCE_PIXELS
				? Math.max(0, Math.min(1, 1 - nearestValidDistance / SNAKE_MOUTH_OPEN_DISTANCE_PIXELS))
				: 0
		snake.mouthOpenRatio = Math.max(idleNibble, proximityOpen)
	}

	return {
		chompedBlock,
		didNudgeWrongBlock,
		completedSwallowCount,
	}
}
