import {computed, ref, watch} from 'vue'
import {useGameLoop} from '@/composables/useGameLoop'
import {useLocale} from '@/composables/useLocale'
import {useParentalSession} from '@/composables/useParentalSession'
import {useSoundEffects} from '@/composables/useSoundEffects'
import {
	COUNTDOWN_START_VALUE,
	COUNTDOWN_STEP_SECONDS,
	EXPRESS_TIER_MINIMUM_SCORE,
	MINIMUM_RECORDED_ROUND_SECONDS,
	SPARKLINE_BUCKET_SECONDS,
	STAR_TARGET_SCORE,
	STEADY_TIER_MINIMUM_SCORE,
	STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX,
	SUPER_FAST_TAPS_PER_SECOND_THRESHOLD,
} from '../constants/round'
import type {MilestoneRank, RoundPhase} from '../types'
import {useSpeedTapSettings} from './useSpeedTapSettings'

export interface SpeedTapCallbacks {
	onTapBurst: (clientX?: number, clientY?: number) => void
	onRecordCelebration: () => void
}

export function useSpeedTapSession(callbacks: SpeedTapCallbacks) {
	const {preferences} = useSpeedTapSettings()
	const {messages} = useLocale()
	const {isCooldownActive} = useParentalSession()
	const {playRisingPop, playCountdownTone, playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

	const isUnlimited = computed(() => preferences.durationSeconds <= 0)
	const roundDurationSeconds = computed(() => Math.max(1, preferences.durationSeconds))
	const highScoreStorageKey = computed(
		() => `${STORAGE_KEY_SPEED_TAP_HIGH_SCORE_PREFIX}.${preferences.durationSeconds}.v1`,
	)

	const phase = ref<RoundPhase>('start')
	const score = ref(0)
	const highScore = ref(0)
	const remainingSeconds = ref(roundDurationSeconds.value)
	const elapsedSeconds = ref(0)
	const countdownValue = ref(COUNTDOWN_START_VALUE)
	const countdownStepElapsed = ref(0)
	const isNewRecord = ref(false)
	const tapBuckets = ref<Array<number>>(Array.of(0))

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
			if(phase.value === 'start') {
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
		const copy = messages.value.games.speedTapContent
		if(score.value >= STAR_TARGET_SCORE) {
			return {
				title: copy.recordShatteredTitle,
				detail: copy.recordShatteredDetail,
			}
		}
		if(score.value >= EXPRESS_TIER_MINIMUM_SCORE) {
			return copy.ranks.rocket
		}
		if(score.value >= STEADY_TIER_MINIMUM_SCORE) {
			return copy.ranks.sparkler
		}
		return copy.ranks.cloud
	})

	function createInitialBuckets(): Array<number> {
		if(isUnlimited.value) {
			return Array.of(0)
		}
		const bucketCount = Math.max(2, Math.ceil(roundDurationSeconds.value / SPARKLINE_BUCKET_SECONDS))
		return Array.from({length: bucketCount}, () => 0)
	}

	const {startLoop, stopLoop} = useGameLoop({
		isExternallyPaused: isCooldownActive,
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
			if(isUnlimited.value) {
				const currentBucketIndex = Math.floor(elapsedSeconds.value / SPARKLINE_BUCKET_SECONDS)
				while(tapBuckets.value.length <= currentBucketIndex) {
					tapBuckets.value.push(0)
				}
			} else {
				remainingSeconds.value = Math.max(0, roundDurationSeconds.value - elapsedSeconds.value)
				if(remainingSeconds.value <= 0) {
					finishRound()
				}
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
		score.value = 0
		remainingSeconds.value = roundDurationSeconds.value
		elapsedSeconds.value = 0
		countdownStepElapsed.value = 0
		isNewRecord.value = false
		tapBuckets.value = createInitialBuckets()

		if(preferences.showCountdown) {
			countdownValue.value = COUNTDOWN_START_VALUE
			phase.value = 'countdown'
			playCountdownTone(false)
		} else {
			beginActivePlay()
		}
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

		const bucketIndex = Math.floor(Math.max(0, elapsedSeconds.value) / SPARKLINE_BUCKET_SECONDS)
		if(isUnlimited.value) {
			while(tapBuckets.value.length <= bucketIndex) {
				tapBuckets.value.push(0)
			}
			const currentCount = tapBuckets.value.at(bucketIndex) ?? 0
			tapBuckets.value[bucketIndex] = currentCount + 1
		} else {
			const clampedIndex = Math.min(tapBuckets.value.length - 1, bucketIndex)
			const currentCount = tapBuckets.value.at(clampedIndex) ?? 0
			tapBuckets.value[clampedIndex] = currentCount + 1
		}

		playRisingPop(score.value)
		callbacks.onTapBurst(clientX, clientY)
	}

	function finishRound(): void {
		if(phase.value !== 'playing') {
			return
		}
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
		tapBuckets,
		isUnlimited,
		actualRoundSeconds,
		formattedClock,
		timerProgress,
		isSuperFastPace,
		milestoneRank,
		startRound,
		recordTap,
		finishRound,
		cancelRound,
	}
}
