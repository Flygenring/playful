import type {Dimensions} from '@/type/common'
import {
	MAXIMUM_SNAKE_SEGMENT_COUNT,
	SNAKE_HEAD_RADIUS_PIXELS,
	SNAKE_MOUTH_OPEN_DISTANCE_PIXELS,
	TARGET_BLOCK_CHOMP_PADDING_PIXELS,
	TARGET_BLOCK_NUDGE_DRAG_PER_SECOND,
	TARGET_BLOCK_NUDGE_SPEED_PIXELS_PER_SECOND,
	TARGET_BLOCK_RADIUS_PIXELS,
} from '../constant/snake'
import type {AbcSnakeMode, SnakeState, TargetBlock} from '../types'
import {isPointInsideControlPedalZone, resolvePlayableBlockBounds} from './spawner'

const SWALLOW_PROGRESS_PER_SECOND = 0.63
export const DEFAULT_MINIMUM_DROP_SPACING_SECONDS = 0.75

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
	readonly resolveMinimumDropSpacingSeconds?: (symbol: string) => number
}): BlockInteractionResult {
	const {
		blocks,
		snake,
		nextTargetIndex,
		mode,
		stageDimensions,
		deltaSeconds,
		resolveMinimumDropSpacingSeconds,
	} = parameters
	let nearestValidDistance = Number.POSITIVE_INFINITY
	let chompedBlock: TargetBlock | null = null
	let didNudgeWrongBlock = false
	let completedSwallowCount = 0
	const {minX, maxX, minY, maxY} = resolvePlayableBlockBounds(stageDimensions)

	if(snake.chompTimer > 0) {
		snake.chompTimer = Math.max(0, snake.chompTimer - deltaSeconds)
	}

	for(let index = 0; index < snake.swallowedBlocks.length; index += 1) {
		const swallowed = snake.swallowedBlocks.at(index)
		if(!swallowed) {
			continue
		}
		swallowed.progress = Math.min(1, swallowed.progress + deltaSeconds * SWALLOW_PROGRESS_PER_SECOND)
		swallowed.remainingDropDelaySeconds = Math.max(
			0,
			swallowed.remainingDropDelaySeconds - deltaSeconds,
		)
	}

	// Drain completed swallows in FIFO order once both bulge travel and time-based spacing elapse
	while(snake.swallowedBlocks.length > 0) {
		const headOfQueue = snake.swallowedBlocks.at(0)
		if(!headOfQueue || headOfQueue.progress < 1 || headOfQueue.remainingDropDelaySeconds > 0) {
			break
		}
		snake.swallowedBlocks.shift()
		completedSwallowCount += 1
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

				const hasQueuedPrecedingSwallow = snake.swallowedBlocks.length > 0
				const clipMinimumSeconds =
					resolveMinimumDropSpacingSeconds?.(block.symbol) ?? DEFAULT_MINIMUM_DROP_SPACING_SECONDS
				const requiredDropDelaySeconds = hasQueuedPrecedingSwallow
					? Math.max(clipMinimumSeconds, snake.secondsSinceLastChomp)
					: 0
				snake.secondsSinceLastChomp = 0

				snake.swallowedBlocks.push({
					id: block.id,
					symbol: block.symbol,
					color: block.color,
					startX: block.x,
					startY: block.y,
					progress: 0,
					remainingDropDelaySeconds: requiredDropDelaySeconds,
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
