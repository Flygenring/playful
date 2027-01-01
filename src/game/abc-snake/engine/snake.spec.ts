import {describe, expect, it} from 'vitest'
import {
	ACTIVE_TARGET_BLOCK_COUNT,
	DANISH_ALPHABET_SEQUENCE,
	ENGLISH_ALPHABET_SEQUENCE,
	INITIAL_SNAKE_SEGMENT_COUNT,
	NUMBER_SEQUENCE,
	resolveSymbolSequence,
	SNAKE_BASE_SPEED_PIXELS_PER_SECOND,
	SNAKE_GENTLE_SPEED_MULTIPLIER,
	TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS,
	TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS,
} from '../constant/snake'
import type {TargetBlock} from '../types'
import {pickNextTailDropVariant, TAIL_DROP_AUDIO_URLS} from '../composable/useAbcSnakeSession'
import {stepTargetBlocksAndCollisions} from './blocks'
import {createInitialSnakeState, steerHeadingTowardAngle, stepSnakeMovement} from './snake'
import {isPointInsideControlPedalZone, replenishTargetBlocks} from './spawner'

const STAGE_DIMENSIONS = {width: 1024, height: 768}

describe('ABC Snake engine', () => {
	it('resolves locale-aware alphabets and number sequences accurately', () => {
		expect(resolveSymbolSequence('letters', 'en-GB')).toEqual(ENGLISH_ALPHABET_SEQUENCE)
		expect(resolveSymbolSequence('letters', 'da-DK')).toEqual(DANISH_ALPHABET_SEQUENCE)
		expect(resolveSymbolSequence('letters', 'da-DK').slice(-3)).toEqual(Array.of('Æ', 'Ø', 'Å'))
		expect(resolveSymbolSequence('numbers', 'en-GB')).toEqual(NUMBER_SEQUENCE)
		expect(resolveSymbolSequence('numbers', 'en-GB')).toHaveLength(30)
	})

	it('steers smoothly with capped angular turn rate and wraps across stage boundaries', () => {
		const turned = steerHeadingTowardAngle(0, Math.PI, 0.5)
		expect(turned).toBeCloseTo(0.5, 5)

		const snake = createInitialSnakeState(STAGE_DIMENSIONS)
		snake.headX = STAGE_DIMENSIONS.width - 5
		snake.headingRadians = 0

		stepSnakeMovement({
			snake,
			stageDimensions: STAGE_DIMENSIONS,
			pointerTarget: null,
			keyboardTurnDirection: 0,
			gentleSpeed: false,
			deltaSeconds: 0.1,
		})

		expect(snake.headX).toBeLessThan(30)
		expect(snake.segments.length).toBe(INITIAL_SNAKE_SEGMENT_COUNT - 1)

		const normalSnake = createInitialSnakeState(STAGE_DIMENSIONS)
		const gentleSnake = createInitialSnakeState(STAGE_DIMENSIONS)
		stepSnakeMovement({
			snake: normalSnake,
			stageDimensions: STAGE_DIMENSIONS,
			pointerTarget: null,
			keyboardTurnDirection: 0,
			gentleSpeed: false,
			deltaSeconds: 0.2,
		})
		stepSnakeMovement({
			snake: gentleSnake,
			stageDimensions: STAGE_DIMENSIONS,
			pointerTarget: null,
			keyboardTurnDirection: 0,
			gentleSpeed: true,
			deltaSeconds: 0.2,
		})

		const normalDelta = normalSnake.headX - STAGE_DIMENSIONS.width * 0.5
		const gentleDelta = gentleSnake.headX - STAGE_DIMENSIONS.width * 0.5
		expect(normalDelta).toBeCloseTo(SNAKE_BASE_SPEED_PIXELS_PER_SECOND * 0.2, 2)
		expect(gentleDelta).toBeCloseTo(
			SNAKE_BASE_SPEED_PIXELS_PER_SECOND * SNAKE_GENTLE_SPEED_MULTIPLIER * 0.2,
			2,
		)
	})

	it('chomps the active target block, opens mouth near targets, and gently nudges wrong blocks aside', () => {
		const snake = createInitialSnakeState(STAGE_DIMENSIONS)
		const blocks = new Array<TargetBlock>()

		const nextId = replenishTargetBlocks({
			blocks,
			sequence: ENGLISH_ALPHABET_SEQUENCE,
			nextTargetIndex: 0,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			snake,
			nextBlockId: 1,
		})

		expect(nextId).toBe(1 + ACTIVE_TARGET_BLOCK_COUNT)
		expect(blocks).toHaveLength(ACTIVE_TARGET_BLOCK_COUNT)
		expect(blocks.at(0)?.symbol).toBe('A')

		for(let firstIndex = 0; firstIndex < blocks.length; firstIndex += 1) {
			const block = blocks.at(firstIndex)!
			expect(block.y).toBeGreaterThanOrEqual(TARGET_BLOCK_TOP_HUD_CLEARANCE_PIXELS)
			expect(isPointInsideControlPedalZone({x: block.x, y: block.y}, STAGE_DIMENSIONS)).toBe(false)
			for(let secondIndex = firstIndex + 1; secondIndex < blocks.length; secondIndex += 1) {
				const otherBlock = blocks.at(secondIndex)!
				expect(Math.hypot(block.x - otherBlock.x, block.y - otherBlock.y)).toBeGreaterThanOrEqual(
					TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS,
				)
			}
		}

		const blockB = blocks.at(1)!
		blockB.x = snake.headX + 10
		blockB.y = snake.headY

		const nudgeResult = stepTargetBlocksAndCollisions({
			blocks,
			snake,
			nextTargetIndex: 0,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			deltaSeconds: 0.05,
		})

		expect(nudgeResult.chompedBlock).toBeNull()
		expect(nudgeResult.didNudgeWrongBlock).toBe(true)
		expect(blockB.velocityX).toBeGreaterThan(0)
		expect(blocks).toHaveLength(ACTIVE_TARGET_BLOCK_COUNT)

		const blockA = blocks.at(0)!
		blockA.x = snake.headX + 5
		blockA.y = snake.headY

		const chompResult = stepTargetBlocksAndCollisions({
			blocks,
			snake,
			nextTargetIndex: 0,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			deltaSeconds: 0.05,
		})

		expect(chompResult.chompedBlock?.symbol).toBe('A')
		expect(snake.segmentCount).toBe(INITIAL_SNAKE_SEGMENT_COUNT + 1)
		expect(blocks).toHaveLength(ACTIVE_TARGET_BLOCK_COUNT - 1)
		expect(chompResult.completedSwallowCount).toBe(0)

		let totalCompletedSwallows = 0
		for(let step = 0; step < 25; step += 1) {
			const stepResult = stepTargetBlocksAndCollisions({
				blocks,
				snake,
				nextTargetIndex: 1,
				mode: 'letters',
				stageDimensions: STAGE_DIMENSIONS,
				deltaSeconds: 0.1,
			})
			totalCompletedSwallows += stepResult.completedSwallowCount
		}
		expect(totalCompletedSwallows).toBe(1)

		// Two blocks eaten close together are spaced in time by at least their spoken clip duration
		const fastBlock1 = blocks.at(0)!
		const fastBlock2 = blocks.at(1)!
		fastBlock1.x = snake.headX + 4
		fastBlock1.y = snake.headY
		stepTargetBlocksAndCollisions({
			blocks,
			snake,
			nextTargetIndex: 1,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			deltaSeconds: 0.05,
			resolveMinimumDropSpacingSeconds: () => 2.2,
		})

		snake.secondsSinceLastChomp = 0.2
		fastBlock2.x = snake.headX + 4
		fastBlock2.y = snake.headY
		stepTargetBlocksAndCollisions({
			blocks,
			snake,
			nextTargetIndex: 2,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			deltaSeconds: 0.05,
			resolveMinimumDropSpacingSeconds: () => 2.2,
		})

		let drainedAt1700ms = 0
		for(let step = 0; step < 17; step += 1) {
			drainedAt1700ms += stepTargetBlocksAndCollisions({
				blocks,
				snake,
				nextTargetIndex: 3,
				mode: 'letters',
				stageDimensions: STAGE_DIMENSIONS,
				deltaSeconds: 0.1,
			}).completedSwallowCount
		}
		expect(drainedAt1700ms).toBe(1)

		// Reset blocks cleanly so prior manual test positioning doesn't skew spacing checks
		blocks.length = 0
		const cleanId = replenishTargetBlocks({
			blocks,
			sequence: ENGLISH_ALPHABET_SEQUENCE,
			nextTargetIndex: 1,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			snake,
			nextBlockId: nextId,
		})
		blocks.pop()


		replenishTargetBlocks({
			blocks,
			sequence: ENGLISH_ALPHABET_SEQUENCE,
			nextTargetIndex: 1,
			mode: 'letters',
			stageDimensions: STAGE_DIMENSIONS,
			snake,
			nextBlockId: cleanId,
			spawnBehindSnake: true,
		})
		expect(blocks).toHaveLength(ACTIVE_TARGET_BLOCK_COUNT)
		for(let firstIndex = 0; firstIndex < blocks.length; firstIndex += 1) {
			const block = blocks.at(firstIndex)!
			for(let secondIndex = firstIndex + 1; secondIndex < blocks.length; secondIndex += 1) {
				const otherBlock = blocks.at(secondIndex)!
				expect(Math.hypot(block.x - otherBlock.x, block.y - otherBlock.y)).toBeGreaterThanOrEqual(
					TARGET_BLOCK_MINIMUM_SEPARATION_PIXELS,
				)
			}
		}
	})

	it('picks tail-drop audio variants with 60/30/10 weights and never repeats #2 or #3 consecutively', () => {
		expect(TAIL_DROP_AUDIO_URLS).toHaveLength(3)
		expect(pickNextTailDropVariant(null, 0.0)).toBe(1)
		expect(pickNextTailDropVariant(null, 0.59)).toBe(1)
		expect(pickNextTailDropVariant(null, 0.6)).toBe(2)
		expect(pickNextTailDropVariant(null, 0.89)).toBe(2)
		expect(pickNextTailDropVariant(null, 0.9)).toBe(3)
		expect(pickNextTailDropVariant(null, 0.99)).toBe(3)

		expect(pickNextTailDropVariant(2, 0.95)).toBe(1)
		expect(pickNextTailDropVariant(3, 0.95)).toBe(1)
		expect(pickNextTailDropVariant(1, 0.95)).toBe(3)
	})
})
