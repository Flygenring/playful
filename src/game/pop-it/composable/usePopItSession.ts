import {computed, onUnmounted, ref, watch, type Ref} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useGameResume} from '@/composable/useGameResume'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {
	BALLOON_HITBOX_MULTIPLIER,
	BUBBLE_HITBOX_MULTIPLIER,
	INITIAL_LEVEL,
	LEVEL_CELEBRATION_DURATION_SECONDS,
	STORAGE_KEY_POP_IT_HIGH_SCORE,
} from '../constant/balloon'
import {
	BUBBLE_CONFETTI_BURST_COUNT,
	FINALE_CONFETTI_BURST_COUNT,
	STANDARD_CONFETTI_BURST_COUNT,
} from '../constant/confetti'
import {
	computeLevelQuota,
	computeTargetActiveBalloons,
	createFinaleBalloon,
	createFinaleBubble,
	createSoapBubble,
	createStandardBalloon,
} from '../engine/balloonSpawner'
import {POP_IT_GAME_ID} from '../locale'
import type {BalloonEntity, BubbleEntity, PopItGameMode, PopItPhase} from '../types'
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

	function replenishTargets(): void {
		const {width, height} = stageDimensions.value

		if(isBubblesMode.value) {
			if(isFinaleStage.value) {
				const hasFinale = bubbles.value.some((item) => item.sizeTier === 'finale')
				if(!hasFinale && poppedInLevel.value < levelQuota.value) {
					bubbles.value.push(createFinaleBubble(nextEntityId++, width, height, preferences.gentleSpeed))
				}
				return
			}

			const targetCount = computeTargetActiveBalloons(level.value)
			const remainingStandardToPop = standardTargetsNeeded.value - poppedInLevel.value
			const desiredOnScreen = Math.min(targetCount, remainingStandardToPop)

			while(bubbles.value.length < desiredOnScreen) {
				bubbles.value.push(
					createSoapBubble(nextEntityId++, width, height, level.value, preferences.gentleSpeed),
				)
			}
			return
		}

		if(isFinaleStage.value) {
			const hasFinale = balloons.value.some((item) => item.sizeTier === 'finale')
			if(!hasFinale && poppedInLevel.value < levelQuota.value) {
				balloons.value.push(createFinaleBalloon(nextEntityId++, width, height, preferences.gentleSpeed))
			}
			return
		}

		const targetCount = computeTargetActiveBalloons(level.value)
		const remainingStandardToPop = standardTargetsNeeded.value - poppedInLevel.value
		const desiredOnScreen = Math.min(targetCount, remainingStandardToPop)

		while(balloons.value.length < desiredOnScreen) {
			balloons.value.push(
				createStandardBalloon(nextEntityId++, width, height, level.value, preferences.gentleSpeed),
			)
		}
	}

	function stepEntities(deltaSeconds: number): void {
		const {width, height} = stageDimensions.value

		for(let index = balloons.value.length - 1; index >= 0; index -= 1) {
			const balloon = balloons.value.at(index)
			if(!balloon) {
				continue
			}
			balloon.y -= balloon.velocityY * deltaSeconds
			balloon.swayPhase += balloon.swayFrequency * deltaSeconds
			const minX = balloon.radius + 12
			const maxX = Math.max(minX, width - balloon.radius - 12)
			const rawX = balloon.baseX + Math.sin(balloon.swayPhase) * balloon.swayAmplitude
			balloon.x = Math.min(maxX, Math.max(minX, rawX))

			if(balloon.y + balloon.radius * 1.4 < 0) {
				if(balloon.sizeTier === 'finale') {
					balloon.y = height + balloon.radius + 20
				} else {
					balloons.value.splice(index, 1)
					comboCount.value = 0
				}
			}
		}

		for(let index = bubbles.value.length - 1; index >= 0; index -= 1) {
			const bubble = bubbles.value.at(index)
			if(!bubble) {
				continue
			}
			bubble.y -= bubble.velocityY * deltaSeconds
			bubble.swayPhase += bubble.swayFrequency * deltaSeconds
			const minX = bubble.radius + 12
			const maxX = Math.max(minX, width - bubble.radius - 12)
			const rawX = bubble.baseX + Math.sin(bubble.swayPhase) * bubble.swayAmplitude
			bubble.x = Math.min(maxX, Math.max(minX, rawX))

			if(bubble.y + bubble.radius * 1.2 < 0) {
				if(bubble.sizeTier === 'finale') {
					bubble.y = height + bubble.radius + 20
				} else {
					bubbles.value.splice(index, 1)
					comboCount.value = 0
				}
			}
		}

		replenishTargets()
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

	function popBalloonAtIndex(index: number): void {
		const balloon = balloons.value.at(index)
		if(!balloon) {
			return
		}

		balloons.value.splice(index, 1)
		poppedInLevel.value += 1
		score.value += balloon.points
		comboCount.value += 1
		saveHighScoreIfBeaten(score.value)

		const isFinale = balloon.sizeTier === 'finale'
		const particleCount = isFinale ? FINALE_CONFETTI_BURST_COUNT : STANDARD_CONFETTI_BURST_COUNT
		callbacks.onPopConfetti(balloon.x, balloon.y, particleCount)

		if(isFinale) {
			playSynthesizedTone('celebrate')
			phase.value = 'level-complete'
			levelCompleteTimer = 0
			return
		}

		playRisingPop(comboCount.value)
		replenishTargets()
	}

	function popBubbleAtIndex(index: number): void {
		const bubble = bubbles.value.at(index)
		if(!bubble) {
			return
		}

		bubbles.value.splice(index, 1)
		poppedInLevel.value += 1
		score.value += bubble.points
		comboCount.value += 1
		saveHighScoreIfBeaten(score.value)

		const isFinale = bubble.sizeTier === 'finale'
		const particleCount = isFinale ? FINALE_CONFETTI_BURST_COUNT : BUBBLE_CONFETTI_BURST_COUNT
		callbacks.onPopConfetti(bubble.x, bubble.y, particleCount)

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
				popBalloonAtIndex(index)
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
				popBubbleAtIndex(index)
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
