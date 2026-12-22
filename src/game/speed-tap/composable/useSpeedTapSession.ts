import {computed, onUnmounted, ref, watch} from 'vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useGameResume} from '@/composable/useGameResume'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {
	COUNTDOWN_START_VALUE,
	COUNTDOWN_STEP_SECONDS,
	EXPRESS_TIER_MINIMUM_SCORE,
	MINIMUM_RECORDED_ROUND_SECONDS,
	ROUND_DURATION_CHOICES_SECONDS,
	STAR_TARGET_SCORE,
	STEADY_TIER_MINIMUM_SCORE,
	STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX,
	SUPER_FAST_TAPS_PER_SECOND_THRESHOLD,
} from '@/game/speed-tap/constant/round'
import {SPEED_TAP_GAME_ID, useSpeedTapLocale} from '../locale'
import type {MilestoneRank, RoundPhase} from '../types'
import {useSpeedTapSettings} from './useSpeedTapSettings'

export function resetSpeedTapScores(): void {
	try {
		for(const duration of ROUND_DURATION_CHOICES_SECONDS) {
			localStorage.removeItem(`${STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX}.${duration}.v1`)
		}
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
}

export interface SpeedTapCallbacks {
	onTapBurst: (clientX?: number, clientY?: number) => void
	onRecordCelebration: () => void
}

interface SpeedTapResumeSnapshot {
	readonly score: number
	readonly elapsedSeconds: number
	readonly remainingSeconds: number
	readonly durationSeconds: number
}

export function useSpeedTapSession(callbacks: SpeedTapCallbacks) {
	const {preferences} = useSpeedTapSettings()
	const {copy} = useSpeedTapLocale()
	const {isGamePaused, setGameplayActive} = useParentalSession()
	const {saveGameSnapshot, peekGameSnapshot, clearGameSnapshot} = useGameResume()
	const {playRisingPop, playCountdownTone, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

	const isUnlimited = computed(() => preferences.durationSeconds <= 0)
	const roundDurationSeconds = computed(() => Math.max(1, preferences.durationSeconds))
	const highScoreStorageKey = computed(
		() => `${STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX}.${preferences.durationSeconds}.v1`,
	)

	const initialSavedSnapshot = peekGameSnapshot<SpeedTapResumeSnapshot>(SPEED_TAP_GAME_ID)
	const resumableSnapshot = ref<SpeedTapResumeSnapshot | null>(
		initialSavedSnapshot && initialSavedSnapshot.durationSeconds === preferences.durationSeconds
			? initialSavedSnapshot
			: null,
	)
	const hasResumableRound = computed(() => resumableSnapshot.value !== null)

	const phase = ref<RoundPhase>('start')
	const score = ref(0)
	const highScore = ref(0)
	const remainingSeconds = ref(roundDurationSeconds.value)
	const elapsedSeconds = ref(0)
	const countdownValue = ref(COUNTDOWN_START_VALUE)
	const countdownStepElapsed = ref(0)
	const isNewRecord = ref(false)

	watch(
		phase,
		(currentPhase) => {
			setGameplayActive(currentPhase === 'playing' || currentPhase === 'countdown')
		},
		{immediate: true},
	)

	onUnmounted(() => {
		setGameplayActive(false)
		if(phase.value === 'playing' && score.value > 0) {
			saveGameSnapshot<SpeedTapResumeSnapshot>(SPEED_TAP_GAME_ID, {
				score: score.value,
				elapsedSeconds: elapsedSeconds.value,
				remainingSeconds: remainingSeconds.value,
				durationSeconds: preferences.durationSeconds,
			})
		}
	})

	function loadHighScore(): void {
		try {
			highScore.value = Number(localStorage.getItem(highScoreStorageKey.value)) || 0
		} catch {
			highScore.value = 0
		}
	}

	watch(
		highScoreStorageKey,
		() => {
			loadHighScore()
			if(resumableSnapshot.value && resumableSnapshot.value.durationSeconds !== preferences.durationSeconds) {
				resumableSnapshot.value = null
				clearGameSnapshot(SPEED_TAP_GAME_ID)
			}
			if(phase.value !== 'start') {
				cancelRound()
			} else {
				remainingSeconds.value = roundDurationSeconds.value
				elapsedSeconds.value = 0
			}
		},
		{immediate: true},
	)

	const actualRoundSeconds = computed(() =>
		isUnlimited.value
			? Math.max(MINIMUM_RECORDED_ROUND_SECONDS, elapsedSeconds.value)
			: preferences.durationSeconds,
	)

	const formattedClock = computed(() => {
		const displaySeconds = isUnlimited.value
			? elapsedSeconds.value
			: Math.max(0, remainingSeconds.value)
		return displaySeconds.toFixed(1)
	})

	const timerProgress = computed(() => {
		if(isUnlimited.value) {
			return 1
		}
		return Math.max(0, Math.min(1, remainingSeconds.value / roundDurationSeconds.value))
	})

	const isSuperFastPace = computed(
		() => score.value / actualRoundSeconds.value > SUPER_FAST_TAPS_PER_SECOND_THRESHOLD,
	)

	const milestoneRank = computed<MilestoneRank>(() => {
		if(score.value >= STAR_TARGET_SCORE) {
			return {
				title: copy.value.play.recordShatteredTitle,
				detail: copy.value.play.recordShatteredDetail,
			}
		}
		if(score.value >= EXPRESS_TIER_MINIMUM_SCORE) {
			return copy.value.ranks.rocket
		}
		if(score.value >= STEADY_TIER_MINIMUM_SCORE) {
			return copy.value.ranks.sparkler
		}
		return copy.value.ranks.cloud
	})

	const {startLoop, stopLoop} = useGameLoop({
		isExternallyPaused: isGamePaused,
		onFrame: (deltaSeconds) => {
			if(phase.value === 'countdown') {
				countdownStepElapsed.value += deltaSeconds
				if(countdownStepElapsed.value >= COUNTDOWN_STEP_SECONDS) {
					countdownStepElapsed.value -= COUNTDOWN_STEP_SECONDS
					countdownValue.value -= 1
					if(countdownValue.value > 0) {
						playCountdownTone(false)
					} else {
						playCountdownTone(true)
						beginActivePlay()
					}
				}
				return
			}

			if(phase.value !== 'playing') {
				return
			}

			elapsedSeconds.value += deltaSeconds

			remainingSeconds.value = Math.max(0, roundDurationSeconds.value - elapsedSeconds.value)
			if(remainingSeconds.value <= 0) {
				finishRound()
			}
		},
	})

	function beginActivePlay(): void {
		phase.value = 'playing'
		elapsedSeconds.value = 0
		remainingSeconds.value = roundDurationSeconds.value
	}

	function startRound(): void {
		void unlockAudioEngine()
		resumableSnapshot.value = null
		clearGameSnapshot(SPEED_TAP_GAME_ID)
		score.value = 0
		remainingSeconds.value = roundDurationSeconds.value
		elapsedSeconds.value = 0
		countdownStepElapsed.value = 0
		isNewRecord.value = false

		if(preferences.showCountdown) {
			countdownValue.value = COUNTDOWN_START_VALUE
			phase.value = 'countdown'
			playCountdownTone(false)
		} else {
			beginActivePlay()
		}
		startLoop()
	}

	function resumeRound(): void {
		const snapshot = resumableSnapshot.value
		if(!snapshot) {
			startRound()
			return
		}
		void unlockAudioEngine()
		score.value = snapshot.score
		elapsedSeconds.value = snapshot.elapsedSeconds
		remainingSeconds.value = snapshot.remainingSeconds
		isNewRecord.value = false
		resumableSnapshot.value = null
		clearGameSnapshot(SPEED_TAP_GAME_ID)
		phase.value = 'playing'
		startLoop()
	}

	function cancelRound(): void {
		stopLoop()
		phase.value = 'start'
		remainingSeconds.value = roundDurationSeconds.value
		elapsedSeconds.value = 0
	}

	function recordTap(clientX?: number, clientY?: number): void {
		if(phase.value !== 'playing') {
			return
		}
		score.value += 1

		playRisingPop(score.value)
		callbacks.onTapBurst(clientX, clientY)
	}

	function finishRound(): void {
		if(phase.value !== 'playing') {
			return
		}
		resumableSnapshot.value = null
		clearGameSnapshot(SPEED_TAP_GAME_ID)
		elapsedSeconds.value = Math.max(MINIMUM_RECORDED_ROUND_SECONDS, elapsedSeconds.value)
		remainingSeconds.value = 0
		phase.value = 'finished'
		stopLoop()

		if(score.value > highScore.value && !isSuperFastPace.value) {
			highScore.value = score.value
			isNewRecord.value = true
			try {
				localStorage.setItem(highScoreStorageKey.value, String(highScore.value))
			} catch {
				// Ignore storage quota errors
			}
			playSynthesizedTone('celebrate')
			callbacks.onRecordCelebration()
		}
	}

	return {
		phase,
		score,
		highScore,
		countdownValue,
		isNewRecord,
		isUnlimited,
		hasResumableRound,
		actualRoundSeconds,
		formattedClock,
		timerProgress,
		isSuperFastPace,
		milestoneRank,
		startRound,
		resumeRound,
		recordTap,
		finishRound,
		cancelRound,
	}
}
