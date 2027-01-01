import {computed, reactive, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/state/useGameLoop'
import {useGameResume} from '@/composable/state/useGameResume'
import {useHighScore} from '@/composable/state/useHighScore'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useSoundEffects} from '@/composable/media/useSoundEffects'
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
import {useAbcSnakeSettings} from './useAbcSnakeSettings'

const SPOKEN_AUDIO_MODULES = import.meta.glob<string>(
	'../../../assets/game/abc-snake/audio/*/*.mp3',
	{eager: true, import: 'default'},
)

const SPOKEN_AUDIO_BY_KEY = new Map<string, string>()
for(const entry of Object.entries(SPOKEN_AUDIO_MODULES)) {
	const [filePath, assetUrl] = entry
	const match = /\/audio\/([^/]+)\/([^/]+)\.mp3$/i.exec(filePath.replaceAll('\\', '/'))
	if(match) {
		const localeFolder = match.at(1) ?? ''
		const symbolStem = (match.at(2) ?? '').toLowerCase()
		SPOKEN_AUDIO_BY_KEY.set(`${localeFolder}:${symbolStem}`, assetUrl)
	}
}

export function resolveSpokenSymbolAudioUrl(
	locale: SupportedLocale,
	symbol: string,
): string | null {
	return SPOKEN_AUDIO_BY_KEY.get(`${locale}:${symbol.toLowerCase()}`) ?? null
}

const TAIL_DROP_AUDIO_MODULES = import.meta.glob<string>(
	'../../../assets/audio/fart-*.mp3',
	{eager: true, import: 'default'},
)

export const TAIL_DROP_AUDIO_URLS: ReadonlyArray<string> = Array.of(1, 2, 3)
	.map((number) => {
		const match = Object.entries(TAIL_DROP_AUDIO_MODULES).find(([path]) =>
			path.endsWith(`/fart-${number}.mp3`),
		)
		return match?.[1] ?? ''
	})
	.filter((url) => url.length > 0)

export function pickNextTailDropVariant(
	previousVariant: 1 | 2 | 3 | null,
	roll = Math.random(),
): 1 | 2 | 3 {
	if(previousVariant === 2 || previousVariant === 3) {
		return 1
	}
	if(roll < 0.6) {
		return 1
	}
	if(roll < 0.9) {
		return 2
	}
	return 3
}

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
		preloadAudioBuffer,
		playAudioUrl,
		playBufferedSound,
		playRisingPop,
		playSynthesizedTone,
		resolveAudioDurationSeconds,
		unlockAudioEngine,
	} = useSoundEffects()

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
	let lastTailDropVariant: 1 | 2 | 3 | null = null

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

	function preloadTailDropAudio(): void {
		for(const audioUrl of TAIL_DROP_AUDIO_URLS) {
			void preloadAudioBuffer(audioUrl, audioUrl)
		}
	}

	function playTailDropAudio(): void {
		const chosenVariant = pickNextTailDropVariant(lastTailDropVariant)
		lastTailDropVariant = chosenVariant
		const audioUrl = TAIL_DROP_AUDIO_URLS.at(chosenVariant - 1)
		if(!audioUrl) {
			return
		}
		if(!playBufferedSound(audioUrl)) {
			void playAudioUrl(audioUrl)
		}
	}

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
			onBlockSpawned: playTailDropAudio,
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

	function playChompedFeedback(symbol: string, comboIndex: number): void {
		const spokenUrl = resolveSpokenSymbolAudioUrl(activeLocale.value, symbol)
		if(spokenUrl) {
			void playAudioUrl(spokenUrl, {exclusive: true})
			return
		}
		playRisingPop(comboIndex)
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
				resolveMinimumDropSpacingSeconds: (symbol) => {
					const spokenUrl = resolveSpokenSymbolAudioUrl(activeLocale.value, symbol)
					return spokenUrl
						? resolveAudioDurationSeconds(spokenUrl, DEFAULT_MINIMUM_DROP_SPACING_SECONDS)
						: DEFAULT_MINIMUM_DROP_SPACING_SECONDS
				},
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
				playChompedFeedback(chomped.symbol, score.value)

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
		void unlockAudioEngine().then(() => {
			preloadTailDropAudio()
		})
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
		void unlockAudioEngine().then(() => {
			preloadTailDropAudio()
		})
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
		blocks.value = new Array()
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
