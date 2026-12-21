import {computed, ref, type Ref} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {
	BALLOON_HITBOX_MULTIPLIER,
	BUBBLE_CONFIGURATION,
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
	createSoapBubble,
	createStandardBalloon,
} from '../engine/balloonSpawner'
import type {BalloonEntity, BubbleEntity, PopItPhase} from '../types'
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

export function usePopItSession(
	stageDimensions: Ref<{width: number; height: number}>,
	callbacks: PopItSessionCallbacks,
) {
	const {preferences} = usePopItSettings()
	const {isCooldownActive} = useParentalSession()
	const {playRisingPop, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

	const phase = ref<PopItPhase>('start')
	const level = ref(INITIAL_LEVEL)
	const poppedInLevel = ref(0)
	const score = ref(0)
	const highScore = ref(loadHighScore())
	const comboCount = ref(0)

	const balloons = ref<Array<BalloonEntity>>(new Array<BalloonEntity>())
	const bubbles = ref<Array<BubbleEntity>>(new Array<BubbleEntity>())

	let nextEntityId = 1
	let bubbleSpawnTimer = 0
	let levelCompleteTimer = 0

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
	const standardBalloonsNeeded = computed(() => Math.max(0, levelQuota.value - 1))
	const isFinaleStage = computed(() => poppedInLevel.value >= standardBalloonsNeeded.value)

	function replenishBalloons(): void {
		const {width, height} = stageDimensions.value
		if(isFinaleStage.value) {
			const hasFinale = balloons.value.some((item) => item.sizeTier === 'finale')
			if(!hasFinale && poppedInLevel.value < levelQuota.value) {
				balloons.value.push(createFinaleBalloon(nextEntityId++, width, height, preferences.gentleSpeed))
			}
			return
		}

		const targetCount = computeTargetActiveBalloons(level.value)
		const remainingStandardToPop = standardBalloonsNeeded.value - poppedInLevel.value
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
					// Gently wrap the finale balloon from the bottom so the child can always finish the level
					balloon.y = height + balloon.radius + 20
				} else {
					balloons.value.splice(index, 1)
					comboCount.value = 0
				}
			}
		}

		replenishBalloons()

		if(!preferences.includeBubbles) {
			if(bubbles.value.length > 0) {
				bubbles.value = new Array<BubbleEntity>()
			}
			return
		}

		bubbleSpawnTimer += deltaSeconds
		if(
			bubbleSpawnTimer >= BUBBLE_CONFIGURATION.spawnIntervalSeconds &&
			bubbles.value.length < BUBBLE_CONFIGURATION.maxActiveBubbles
		) {
			bubbleSpawnTimer = 0
			bubbles.value.push(createSoapBubble(nextEntityId++, width, height, preferences.gentleSpeed))
		}

		for(let index = bubbles.value.length - 1; index >= 0; index -= 1) {
			const bubble = bubbles.value.at(index)
			if(!bubble) {
				continue
			}
			bubble.y -= bubble.velocityY * deltaSeconds
			bubble.swayPhase += bubble.swayFrequency * deltaSeconds
			bubble.x = bubble.baseX + Math.sin(bubble.swayPhase) * bubble.swayAmplitude

			if(bubble.y + bubble.radius < 0) {
				bubbles.value.splice(index, 1)
			}
		}
	}

	const {startLoop, stopLoop} = useGameLoop({
		isExternallyPaused: isCooldownActive,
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
		level.value = INITIAL_LEVEL
		poppedInLevel.value = 0
		score.value = 0
		comboCount.value = 0
		bubbleSpawnTimer = 0
		levelCompleteTimer = 0
		balloons.value = new Array<BalloonEntity>()
		bubbles.value = new Array<BubbleEntity>()
		phase.value = 'playing'
		replenishBalloons()
		startLoop()
	}

	function advanceToNextLevel(): void {
		level.value += 1
		poppedInLevel.value = 0
		levelCompleteTimer = 0
		balloons.value = new Array<BalloonEntity>()
		phase.value = 'playing'
		replenishBalloons()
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
		replenishBalloons()
	}

	function popBubbleAtIndex(index: number): void {
		const bubble = bubbles.value.at(index)
		if(!bubble) {
			return
		}
		bubbles.value.splice(index, 1)
		score.value += bubble.points
		saveHighScoreIfBeaten(score.value)
		callbacks.onPopConfetti(bubble.x, bubble.y, BUBBLE_CONFETTI_BURST_COUNT)
		playSynthesizedTone('chime')
	}

	function handlePointerTap(localX: number, localY: number): void {
		if(phase.value !== 'playing') {
			return
		}

		// Check topmost balloons first (rendered last in DOM)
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

		// Also allow tapping soap bubbles directly
		handlePointerDrag(localX, localY)
	}

	function handlePointerDrag(localX: number, localY: number): void {
		if(phase.value !== 'playing' || !preferences.includeBubbles) {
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
		balloons,
		bubbles,
		startGame,
		cancelToStart,
		handlePointerTap,
		handlePointerDrag,
	}
}
