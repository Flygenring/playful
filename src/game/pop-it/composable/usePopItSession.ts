import {computed, onUnmounted, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useGameResume} from '@/composable/useGameResume'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {
	BALLOON_HITBOX_MULTIPLIER,
	BUBBLE_CONFETTI_BURST_COUNT,
	BUBBLE_HITBOX_MULTIPLIER,
	FINALE_CONFETTI_BURST_COUNT,
	INITIAL_LEVEL,
	LEVEL_CELEBRATION_DURATION_SECONDS,
	STANDARD_CONFETTI_BURST_COUNT,
	STORAGE_KEY_POP_IT_HIGH_SCORE,
} from '../constant/entity'
import {
	computeLevelQuota,
	computeTargetActiveCount,
	createFinaleBalloon,
	createFinaleBubble,
	createSoapBubble,
	createStandardBalloon,
} from '../engine/spawner'
import {POP_IT_GAME_ID} from '../locale'
import type {BalloonEntity, BubbleEntity, FloatingTarget, PopItGameMode, PopItPhase} from '../types'
import {usePopItSettings} from './usePopItSettings'

export function resetPopItScores(): void {
	try {
		localStorage.removeItem(STORAGE_KEY_POP_IT_HIGH_SCORE)
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
}

export interface PopItSessionCallbacks {
	onPopConfetti: (x: number, y: number, particleCount: number) => void
}

interface PopItResumeSnapshot {
	readonly level: number
	readonly poppedInLevel: number
	readonly score: number
	readonly gameMode: PopItGameMode
}

export function usePopItSession(
	stageDimensions: Ref<{width: number; height: number}>,
	callbacks: PopItSessionCallbacks,
) {
	const {preferences} = usePopItSettings()
	const {isGamePaused, setGameplayActive} = useParentalSession()
	const {saveGameSnapshot, peekGameSnapshot, clearGameSnapshot} = useGameResume()
	const {playRisingPop, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

	const initialSavedSnapshot = peekGameSnapshot<PopItResumeSnapshot>(POP_IT_GAME_ID)
	const resumableSnapshot = ref<PopItResumeSnapshot | null>(
		initialSavedSnapshot && initialSavedSnapshot.gameMode === preferences.gameMode
			? initialSavedSnapshot
			: null,
	)
	const hasResumableGame = computed(() => resumableSnapshot.value !== null)

	const phase = ref<PopItPhase>('start')
	const level = ref(INITIAL_LEVEL)
	const poppedInLevel = ref(0)
	const score = ref(0)
	const highScore = ref(loadHighScore())
	const comboCount = ref(0)

	const balloons = ref<Array<BalloonEntity>>(new Array<BalloonEntity>())
	const bubbles = ref<Array<BubbleEntity>>(new Array<BubbleEntity>())

	let nextEntityId = 1
	let levelCompleteTimer = 0

	watch(
		phase,
		(currentPhase) => {
			setGameplayActive(currentPhase === 'playing')
		},
		{immediate: true},
	)

	onUnmounted(() => {
		setGameplayActive(false)
		if(
			phase.value === 'playing' &&
			(level.value > INITIAL_LEVEL || poppedInLevel.value > 0 || score.value > 0)
		) {
			saveGameSnapshot<PopItResumeSnapshot>(POP_IT_GAME_ID, {
				level: level.value,
				poppedInLevel: poppedInLevel.value,
				score: score.value,
				gameMode: preferences.gameMode,
			})
		}
	})

	watch(
		() => preferences.gameMode,
		() => {
			if(resumableSnapshot.value && resumableSnapshot.value.gameMode !== preferences.gameMode) {
				resumableSnapshot.value = null
				clearGameSnapshot(POP_IT_GAME_ID)
			}
			if(phase.value !== 'start') {
				cancelToStart()
			}
		},
	)

	function loadHighScore(): number {
		try {
			return Number(localStorage.getItem(STORAGE_KEY_POP_IT_HIGH_SCORE)) || 0
		} catch {
			return 0
		}
	}

	function saveHighScoreIfBeaten(candidateScore: number): void {
		if(candidateScore <= highScore.value) {
			return
		}
		highScore.value = candidateScore
		try {
			localStorage.setItem(STORAGE_KEY_POP_IT_HIGH_SCORE, String(candidateScore))
		} catch {
			// Ignore storage quota errors
		}
	}

	const levelQuota = computed(() => computeLevelQuota(level.value))
	const standardTargetsNeeded = computed(() => Math.max(0, levelQuota.value - 1))
	const isFinaleStage = computed(() => poppedInLevel.value >= standardTargetsNeeded.value)
	const isBubblesMode = computed(() => preferences.gameMode === 'bubbles')

	function replenishEntities<Target extends FloatingTarget>(
		entities: Array<Target>,
		createFinale: () => Target,
		createStandard: () => Target,
	): void {
		if(isFinaleStage.value) {
			const hasFinale = entities.some((item) => item.sizeTier === 'finale')
			if(!hasFinale && poppedInLevel.value < levelQuota.value) {
				entities.push(createFinale())
			}
			return
		}

		const targetCount = computeTargetActiveCount(level.value)
		const remainingStandardToPop = standardTargetsNeeded.value - poppedInLevel.value
		const desiredOnScreen = Math.min(targetCount, remainingStandardToPop)

		while(entities.length < desiredOnScreen) {
			entities.push(createStandard())
		}
	}

	function replenishTargets(): void {
		const {width, height} = stageDimensions.value

		if(isBubblesMode.value) {
			replenishEntities(
				bubbles.value,
				() => createFinaleBubble(nextEntityId++, width, height, preferences.gentleSpeed),
				() => createSoapBubble(nextEntityId++, width, height, level.value, preferences.gentleSpeed),
			)
			return
		}

		replenishEntities(
			balloons.value,
			() => createFinaleBalloon(nextEntityId++, width, height, preferences.gentleSpeed),
			() => createStandardBalloon(nextEntityId++, width, height, level.value, preferences.gentleSpeed),
		)
	}

	function advanceFloatingList<Target extends FloatingTarget>(
		entities: Array<Target>,
		stageWidth: number,
		exitHeightMultiplier: number,
		deltaSeconds: number,
	): void {
		for(let index = entities.length - 1; index >= 0; index -= 1) {
			const entity = entities.at(index)
			if(!entity) {
				continue
			}
			entity.y -= entity.velocityY * deltaSeconds
			entity.swayPhase += entity.swayFrequency * deltaSeconds
			const minX = entity.radius + 12
			const maxX = Math.max(minX, stageWidth - entity.radius - 12)
			const rawX = entity.baseX + Math.sin(entity.swayPhase) * entity.swayAmplitude
			entity.x = Math.min(maxX, Math.max(minX, rawX))
			if(entity.y + entity.radius * exitHeightMultiplier < 0) {
				entities.splice(index, 1)
				replenishTargets()
			}
		}

	}

	function stepEntities(deltaSeconds: number): void {
		const {width} = stageDimensions.value

		if(isBubblesMode.value) {
			advanceFloatingList(bubbles.value, width, 1.2, deltaSeconds)
			return
		}

		advanceFloatingList(balloons.value, width, 1.5, deltaSeconds)
	}

	const {startLoop, stopLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'level-complete') {
				levelCompleteTimer += deltaSeconds
				if(levelCompleteTimer >= LEVEL_CELEBRATION_DURATION_SECONDS) {
					advanceToNextLevel()
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			stepEntities(deltaSeconds)
		},
	})

	function startGame(): void {
		void unlockAudioEngine()
		resumableSnapshot.value = null
		clearGameSnapshot(POP_IT_GAME_ID)
		level.value = INITIAL_LEVEL
		poppedInLevel.value = 0
		score.value = 0
		comboCount.value = 0
		levelCompleteTimer = 0
		balloons.value = new Array<BalloonEntity>()
		bubbles.value = new Array<BubbleEntity>()
		phase.value = 'playing'
		replenishTargets()
		startLoop()
	}

	function resumeGame(): void {
		const snapshot = resumableSnapshot.value
		if(!snapshot) {
			startGame()
			return
		}
		void unlockAudioEngine()
		level.value = snapshot.level
		poppedInLevel.value = snapshot.poppedInLevel
		score.value = snapshot.score
		comboCount.value = 0
		levelCompleteTimer = 0
		balloons.value = new Array<BalloonEntity>()
		bubbles.value = new Array<BubbleEntity>()
		resumableSnapshot.value = null
		clearGameSnapshot(POP_IT_GAME_ID)
		phase.value = 'playing'
		replenishTargets()
		startLoop()
	}

	function advanceToNextLevel(): void {
		level.value += 1
		poppedInLevel.value = 0
		levelCompleteTimer = 0
		balloons.value = new Array<BalloonEntity>()
		bubbles.value = new Array<BubbleEntity>()
		phase.value = 'playing'
		replenishTargets()
	}

	function cancelToStart(): void {
		stopLoop()
		phase.value = 'start'
		balloons.value = new Array<BalloonEntity>()
		bubbles.value = new Array<BubbleEntity>()
	}

	function popEntityAtIndex<Target extends FloatingTarget>(
		entities: Array<Target>,
		index: number,
		standardBurstCount: number,
	): void {
		const entity = entities.at(index)
		if(!entity) {
			return
		}

		entities.splice(index, 1)
		poppedInLevel.value += 1
		score.value += entity.points
		comboCount.value += 1
		saveHighScoreIfBeaten(score.value)

		const isFinale = entity.sizeTier === 'finale'
		const particleCount = isFinale ? FINALE_CONFETTI_BURST_COUNT : standardBurstCount
		callbacks.onPopConfetti(entity.x, entity.y, particleCount)

		if(isFinale) {
			playSynthesizedTone('celebrate')
			phase.value = 'level-complete'
			levelCompleteTimer = 0
			return
		}

		playRisingPop(comboCount.value)
		replenishTargets()
	}

	function handlePointerTap(localX: number, localY: number): void {
		if(phase.value !== 'playing') {
			return
		}

		if(isBubblesMode.value) {
			handlePointerDrag(localX, localY)
			return
		}

		for(let index = balloons.value.length - 1; index >= 0; index -= 1) {
			const balloon = balloons.value.at(index)
			if(!balloon) {
				continue
			}
			const distance = Math.hypot(localX - balloon.x, localY - balloon.y)
			if(distance <= balloon.radius * BALLOON_HITBOX_MULTIPLIER) {
				popEntityAtIndex(balloons.value, index, STANDARD_CONFETTI_BURST_COUNT)
				return
			}
		}
	}

	function handlePointerDrag(localX: number, localY: number): void {
		if(phase.value !== 'playing' || !isBubblesMode.value) {
			return
		}

		for(let index = bubbles.value.length - 1; index >= 0; index -= 1) {
			const bubble = bubbles.value.at(index)
			if(!bubble) {
				continue
			}
			const distance = Math.hypot(localX - bubble.x, localY - bubble.y)
			if(distance <= bubble.radius * BUBBLE_HITBOX_MULTIPLIER) {
				popEntityAtIndex(bubbles.value, index, BUBBLE_CONFETTI_BURST_COUNT)
			}
		}
	}

	return {
		phase,
		level,
		poppedInLevel,
		levelQuota,
		score,
		highScore,
		hasResumableGame,
		balloons,
		bubbles,
		startGame,
		resumeGame,
		cancelToStart,
		handlePointerTap,
		handlePointerDrag,
	}
}
