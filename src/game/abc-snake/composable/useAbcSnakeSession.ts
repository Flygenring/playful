import {computed, reactive, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/state/useGameLoop'
import {useGameResume} from '@/composable/state/useGameResume'
import {useHighScore} from '@/composable/state/useHighScore'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {removeStoredKey} from '@/engine/storage'
import type {Dimensions, PointCoordinates} from '@/type/common'
import type {SupportedLocale} from '@/type/locale'
import {
	CHOMP_CONFETTI_BURST_COUNT,
	INITIAL_SNAKE_SEGMENT_COUNT,
	resolveSymbolSequence,
	SEQUENCE_COMPLETE_DURATION_SECONDS,
	STORAGE_KEY_ABC_SNAKE_HIGH_SCORE,
} from '../constant/snake'
import {
	DEFAULT_MINIMUM_DROP_SPACING_SECONDS,
	stepTargetBlocksAndCollisions,
} from '../engine/blocks'
import {createInitialSnakeState, stepSnakeMovement} from '../engine/snake'
import {replenishTargetBlocks} from '../engine/spawner'
import {ABC_SNAKE_GAME_ID} from '../locale'
import type {AbcSnakeMode, AbcSnakePhase, SnakeState, TargetBlock} from '../types'
import {useAbcSnakeAudio} from './useAbcSnakeAudio'
import {useAbcSnakeSettings} from './useAbcSnakeSettings'

export function resetAbcSnakeScores(): void {
	removeStoredKey(STORAGE_KEY_ABC_SNAKE_HIGH_SCORE)
}

export interface AbcSnakeSessionCallbacks {
	onChompConfetti: (x: number, y: number, particleCount: number) => void
	onSequenceCompleteCelebration: () => void
}

interface AbcSnakeResumeSnapshot {
	readonly nextTargetIndex: number
	readonly score: number
	readonly segmentCount: number
	readonly gameMode: AbcSnakeMode
	readonly locale: SupportedLocale
}

export function useAbcSnakeSession(
	stageDimensions: Ref<Dimensions>,
	callbacks: AbcSnakeSessionCallbacks,
) {
	const {preferences} = useAbcSnakeSettings()
	const {activeLocale} = useLocale()
	const {isGamePaused} = useParentalSession()
	const {bindRoundLifecycle, useResumableSnapshot} = useGameResume()
	const {highScore, recordScore} = useHighScore(STORAGE_KEY_ABC_SNAKE_HIGH_SCORE)
	const {
		prepareAudioForLocale,
		playChompedSymbol,
		getSymbolSpokenDurationSeconds,
		playTailDropPop,
		playSynthesizedTone,
	} = useAbcSnakeAudio()

	const {
		snapshot: resumableSnapshot,
		hasSnapshot: hasResumableGame,
		consumeSnapshot,
		discardSnapshot,
	} = useResumableSnapshot<AbcSnakeResumeSnapshot>(
		ABC_SNAKE_GAME_ID,
		(saved) => saved.gameMode === preferences.gameMode && saved.locale === activeLocale.value,
	)

	const phase = ref<AbcSnakePhase>('start')
	const nextTargetIndex = ref(0)
	const score = ref(0)
	const pointerTarget = ref<PointCoordinates | null>(null)
	const keyboardTurnDirection = ref<-1 | 0 | 1>(0)

	const activeSequence = computed(() =>
		resolveSymbolSequence(preferences.gameMode, activeLocale.value),
	)
	const isFreePlayMode = computed(() => preferences.gameMode === 'free-play')
	const sequenceLength = computed(() => activeSequence.value.length)
	const nextTargetSymbol = computed(
		() => activeSequence.value.at(nextTargetIndex.value) ?? activeSequence.value.at(0) ?? 'A',
	)

	const snake = reactive<SnakeState>(
		createInitialSnakeState(stageDimensions.value, INITIAL_SNAKE_SEGMENT_COUNT),
	)
	const blocks = ref<Array<TargetBlock>>(new Array<TargetBlock>())

	let nextBlockId = 1
	let sequenceCompleteTimer = 0
	let nudgeCooldownSeconds = 0

	bindRoundLifecycle<AbcSnakePhase, AbcSnakeResumeSnapshot>({
		gameId: ABC_SNAKE_GAME_ID,
		phase,
		isPlayingPhase: (currentPhase) => currentPhase === 'playing',
		canSaveSnapshot: () =>
			phase.value === 'playing' && (nextTargetIndex.value > 0 || score.value > 0),
		createSnapshot: () => ({
			nextTargetIndex: nextTargetIndex.value,
			score: score.value,
			segmentCount: snake.segmentCount,
			gameMode: preferences.gameMode,
			locale: activeLocale.value,
		}),
	})

	watch(
		() => [preferences.gameMode, activeLocale.value],
		() => {
			if(
				resumableSnapshot.value &&
				(resumableSnapshot.value.gameMode !== preferences.gameMode ||
					resumableSnapshot.value.locale !== activeLocale.value)
			) {
				discardSnapshot()
			}
			if(phase.value !== 'start') {
				cancelToStart()
			}
		},
	)

	function syncTargetBlocks(
		spawnBehindSnake = false,
		maxToSpawn = Number.POSITIVE_INFINITY,
	): void {
		nextBlockId = replenishTargetBlocks({
			blocks: blocks.value,
			sequence: activeSequence.value,
			nextTargetIndex: nextTargetIndex.value,
			mode: preferences.gameMode,
			stageDimensions: stageDimensions.value,
			snake,
			nextBlockId,
			spawnBehindSnake,
			maxToSpawn,
			onBlockSpawned: playTailDropPop,
		})
	}

	function resetPlayfield(segmentCount: number): void {
		Object.assign(snake, createInitialSnakeState(stageDimensions.value, segmentCount))
		blocks.value = new Array<TargetBlock>()
		pointerTarget.value = null
		keyboardTurnDirection.value = 0
		nudgeCooldownSeconds = 0
		syncTargetBlocks(false)
	}

	const {startLoop, stopLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'level-complete') {
				stepSnakeMovement({
					snake,
					stageDimensions: stageDimensions.value,
					pointerTarget: null,
					keyboardTurnDirection: 0,
					gentleSpeed: preferences.gentleSpeed,
					deltaSeconds,
				})
				sequenceCompleteTimer += deltaSeconds
				if(sequenceCompleteTimer >= SEQUENCE_COMPLETE_DURATION_SECONDS) {
					nextTargetIndex.value = 0
					sequenceCompleteTimer = 0
					resetPlayfield(INITIAL_SNAKE_SEGMENT_COUNT)
					phase.value = 'playing'
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			if(nudgeCooldownSeconds > 0) {
				nudgeCooldownSeconds = Math.max(0, nudgeCooldownSeconds - deltaSeconds)
			}

			stepSnakeMovement({
				snake,
				stageDimensions: stageDimensions.value,
				pointerTarget: pointerTarget.value,
				keyboardTurnDirection: keyboardTurnDirection.value,
				gentleSpeed: preferences.gentleSpeed,
				deltaSeconds,
			})

			const interaction = stepTargetBlocksAndCollisions({
				blocks: blocks.value,
				snake,
				nextTargetIndex: nextTargetIndex.value,
				mode: preferences.gameMode,
				stageDimensions: stageDimensions.value,
				deltaSeconds,
				resolveMinimumDropSpacingSeconds: (symbol) =>
					getSymbolSpokenDurationSeconds(
						activeLocale.value,
						symbol,
						DEFAULT_MINIMUM_DROP_SPACING_SECONDS,
					),
			})

			if(interaction.didNudgeWrongBlock && nudgeCooldownSeconds === 0) {
				nudgeCooldownSeconds = 0.25
				playSynthesizedTone('gentle-bounce')
			}

			if(interaction.completedSwallowCount > 0 && preferences.spawnBehindSnake) {
				syncTargetBlocks(true, interaction.completedSwallowCount)
			}

			if(interaction.chompedBlock) {
				const chomped = interaction.chompedBlock
				score.value += 1
				recordScore(score.value)
				callbacks.onChompConfetti(chomped.x, chomped.y, CHOMP_CONFETTI_BURST_COUNT)
				playChompedSymbol(activeLocale.value, chomped.symbol, score.value)

				if(!isFreePlayMode.value) {
					nextTargetIndex.value += 1
					if(nextTargetIndex.value >= sequenceLength.value) {
						pointerTarget.value = null
						keyboardTurnDirection.value = 0
						playSynthesizedTone('celebrate')
						callbacks.onSequenceCompleteCelebration()
						phase.value = 'level-complete'
						sequenceCompleteTimer = 0
						return
					}
				}

				if(!preferences.spawnBehindSnake) {
					syncTargetBlocks(false)
				}
			}
		},
	})

	function startGame(): void {
		void prepareAudioForLocale(activeLocale.value)
		discardSnapshot()
		nextTargetIndex.value = 0
		score.value = 0
		sequenceCompleteTimer = 0
		resetPlayfield(INITIAL_SNAKE_SEGMENT_COUNT)
		phase.value = 'playing'
		startLoop()
	}

	function resumeGame(): void {
		const snapshot = consumeSnapshot()
		if(!snapshot) {
			startGame()
			return
		}
		void prepareAudioForLocale(activeLocale.value)
		nextTargetIndex.value = snapshot.nextTargetIndex
		score.value = snapshot.score
		sequenceCompleteTimer = 0
		resetPlayfield(snapshot.segmentCount)
		phase.value = 'playing'
		startLoop()
	}

	function cancelToStart(): void {
		stopLoop()
		phase.value = 'start'
		pointerTarget.value = null
		keyboardTurnDirection.value = 0
		blocks.value = new Array<TargetBlock>()
	}

	function steerTowardPoint(coordinates: PointCoordinates): void {
		if(phase.value !== 'playing') {
			return
		}
		pointerTarget.value = coordinates
	}

	function releasePointerSteering(): void {
		pointerTarget.value = null
	}

	function setKeyboardTurnDirection(direction: -1 | 0 | 1): void {
		keyboardTurnDirection.value = phase.value === 'playing' ? direction : 0
	}

	return {
		phase,
		nextTargetIndex,
		nextTargetSymbol,
		sequenceLength,
		isFreePlayMode,
		score,
		highScore,
		hasResumableGame,
		snake,
		blocks,
		startGame,
		resumeGame,
		cancelToStart,
		steerTowardPoint,
		releasePointerSteering,
		setKeyboardTurnDirection,
	}
}
