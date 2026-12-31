import type {Dimensions, PointCoordinates} from '@/type/common'
import {TARGET_BLOCK_SWATCHES} from '../constant/palette'
import {
	ACTIVE_TARGET_BLOCK_COUNT,
	TARGET_BLOCK_HEAD_CLEARANCE_PIXELS,
	TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS,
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

	// Deterministic grid scan fallback guarantees >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS clearance
	const gridStep = 24
	for(let candidateY = minY; candidateY <= maxY; candidateY += gridStep) {
		for(let candidateX = minX; candidateX <= maxX; candidateX += gridStep) {
			if(isPointInsideControlPedalZone({x: candidateX, y: candidateY}, stageDimensions)) {
				continue
			}
			const headDistance = Math.hypot(candidateX - snake.headX, candidateY - snake.headY)
			const nearestBlockDistance = measureNearestBlockDistance(
				{x: candidateX, y: candidateY},
				existingBlocks,
			)
			if(
				headDistance >= TARGET_BLOCK_HEAD_CLEARANCE_PIXELS &&
				nearestBlockDistance >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS
			) {
				return {x: candidateX, y: candidateY}
			}
		}
	}

	// Secondary grid pass: guarantee >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS while maximising head distance
	let bestGridCandidate: PointCoordinates | null = null
	let bestGridHeadDistance = -1
	for(let candidateY = minY; candidateY <= maxY; candidateY += gridStep) {
		for(let candidateX = minX; candidateX <= maxX; candidateX += gridStep) {
			if(isPointInsideControlPedalZone({x: candidateX, y: candidateY}, stageDimensions)) {
				continue
			}
			const nearestBlockDistance = measureNearestBlockDistance(
				{x: candidateX, y: candidateY},
				existingBlocks,
			)
			if(nearestBlockDistance >= TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS) {
				const headDistance = Math.hypot(candidateX - snake.headX, candidateY - snake.headY)
				if(headDistance > bestGridHeadDistance) {
					bestGridHeadDistance = headDistance
					bestGridCandidate = {x: candidateX, y: candidateY}
				}
			}
		}
	}
	if(bestGridCandidate) {
		return bestGridCandidate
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

	const angleOffsets = Array.of(0.45, -0.45, 0.9, -0.9, 1.35, -1.35, Math.PI)
	const radiusSteps = Array.of(dropDistance, dropDistance + 60, dropDistance + 120, dropDistance + 180)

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
		}
	}

	return findOpenBlockPosition(stageDimensions, existingBlocks, snake)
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
	readonly maxToSpawn?: number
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
		maxToSpawn = Number.POSITIVE_INFINITY,
		onBlockSpawned,
	} = parameters
	let currentBlockId = parameters.nextBlockId
	let spawnedThisCall = 0

	const remainingCount =
		mode === 'free-play'
			? ACTIVE_TARGET_BLOCK_COUNT
			: Math.min(ACTIVE_TARGET_BLOCK_COUNT, sequence.length - nextTargetIndex)

	const existingSequenceIndices = new Set(blocks.map((block) => block.sequenceIndex))

	if(mode === 'free-play') {
		while(blocks.length < remainingCount && spawnedThisCall < maxToSpawn) {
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
			spawnedThisCall += 1
			if(spawnBehindSnake) {
				onBlockSpawned?.(position)
			}
		}
		return currentBlockId
	}

	for(let offset = 0; offset < remainingCount; offset += 1) {
		if(spawnedThisCall >= maxToSpawn) {
			break
		}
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
		spawnedThisCall += 1
		if(spawnBehindSnake) {
			onBlockSpawned?.(position)
		}
	}
	return currentBlockId
}
