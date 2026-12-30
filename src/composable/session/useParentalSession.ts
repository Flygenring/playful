import {computed, ref, watch} from 'vue'
import {SESSION_CAUTION_THRESHOLD_SECONDS, SESSION_WARNING_THRESHOLD_SECONDS} from '@/constant/interface.ts'
import {
	MILLISECONDS_PER_MINUTE,
	MILLISECONDS_PER_SECOND,
	MINUTES_PER_HOUR,
	SECONDS_PER_MINUTE,
} from '@/constant/time.ts'
import {loadPersistedSessionState, persistSessionState} from '@/engine/storageParental.ts'
import {
	formatDurationSeconds,
	getMinutesOfDay,
	isTimeWithinNightWindow,
	parseTimeToMinutes,
} from '@/engine/timeWindow.ts'
import {useGameLobbyVisibility} from './useGameLobbyVisibility.ts'
import {useParentalSettings} from './useParentalSettings.ts'

const DEFAULT_NIGHT_START_MINUTES = 19 * MINUTES_PER_HOUR + 30
const DEFAULT_NIGHT_END_MINUTES = 7 * MINUTES_PER_HOUR

const {settings: parentalSettings, resetParentalSettings: resetStoredSettings} = useParentalSettings()
const initialSessionState = loadPersistedSessionState(
	parentalSettings.sessionLimitMinutes * SECONDS_PER_MINUTE,
)
const remainingPlaySeconds = ref<number>(initialSessionState.remainingPlaySeconds)
const cooldownEndsAtTimestamp = ref<number | null>(initialSessionState.cooldownEndsAtTimestamp)
const currentTimestamp = ref<number>(Date.now())
const activeModalCount = ref<number>(0)
const isGameplayActive = ref<boolean>(false)
const isNightOverrideActive = ref<boolean>(false)

function syncSessionStateToStorage(): void {
	persistSessionState({
		remainingPlaySeconds: remainingPlaySeconds.value,
		cooldownEndsAtTimestamp: cooldownEndsAtTimestamp.value,
	})
}

watch(
	() => [
		parentalSettings.nightRestrictionEnabled,
		parentalSettings.nightStartTime,
		parentalSettings.nightEndTime,
	],
	() => {
		isNightOverrideActive.value = false
	},
)

/**
 * Provides singleton reactive state for active playtime countdowns, bedtime restrictions,
 * modal pause tracking, and cooldown break locks persisted locally in `localStorage`.
 */
export function useParentalSession() {
	const {isGameVisibleInLobby, toggleGameLobbyVisibility} = useGameLobbyVisibility()

	const hasTimeLimit = computed(() => parentalSettings.sessionLimitMinutes > 0)

	const cooldownRemainingSeconds = computed(() => {
		if(cooldownEndsAtTimestamp.value === null) {
			return 0
		}
		const remainingMilliseconds = cooldownEndsAtTimestamp.value - currentTimestamp.value
		return Math.max(0, Math.ceil(remainingMilliseconds / MILLISECONDS_PER_SECOND))
	})

	const isCooldownActive = computed(() => cooldownRemainingSeconds.value > 0)

	const isInNightWindow = computed(() => {
		if(!parentalSettings.nightRestrictionEnabled) {
			return false
		}
		const currentMinutes = getMinutesOfDay(currentTimestamp.value)
		const startMinutes = parseTimeToMinutes(parentalSettings.nightStartTime, DEFAULT_NIGHT_START_MINUTES)
		const endMinutes = parseTimeToMinutes(parentalSettings.nightEndTime, DEFAULT_NIGHT_END_MINUTES)
		return isTimeWithinNightWindow(currentMinutes, startMinutes, endMinutes)
	})

	const isNightRestricted = computed(() => isInNightWindow.value && !isNightOverrideActive.value)
	const isModalOpen = computed(() => activeModalCount.value > 0)
	const isGamePaused = computed(
		() => isCooldownActive.value || isNightRestricted.value || isModalOpen.value,
	)

	const isCautionZone = computed(
		() =>
			hasTimeLimit.value &&
			!isCooldownActive.value &&
			remainingPlaySeconds.value > SESSION_WARNING_THRESHOLD_SECONDS &&
			remainingPlaySeconds.value <= SESSION_CAUTION_THRESHOLD_SECONDS,
	)

	const isWarningZone = computed(
		() =>
			hasTimeLimit.value &&
			!isCooldownActive.value &&
			remainingPlaySeconds.value > 0 &&
			remainingPlaySeconds.value <= SESSION_WARNING_THRESHOLD_SECONDS,
	)

	function syncWallClock(): void {
		currentTimestamp.value = Date.now()

		if(!isInNightWindow.value && isNightOverrideActive.value) {
			isNightOverrideActive.value = false
		}

		if(cooldownEndsAtTimestamp.value !== null && currentTimestamp.value >= cooldownEndsAtTimestamp.value) {
			resetPlaytimeSession()
		}
	}

	function advanceActivePlaytime(deltaSeconds: number): void {
		syncWallClock()

		if(!hasTimeLimit.value || isCooldownActive.value || isNightRestricted.value) {
			return
		}

		remainingPlaySeconds.value = Math.max(0, remainingPlaySeconds.value - deltaSeconds)

		if(remainingPlaySeconds.value === 0) {
			cooldownEndsAtTimestamp.value =
				Date.now() + parentalSettings.cooldownDurationMinutes * MILLISECONDS_PER_MINUTE
		}
		syncSessionStateToStorage()
	}

	function refreshCooldownClock(): void {
		syncWallClock()
	}

	function resetPlaytimeSession(): void {
		cooldownEndsAtTimestamp.value = null
		remainingPlaySeconds.value = parentalSettings.sessionLimitMinutes * SECONDS_PER_MINUTE
		syncSessionStateToStorage()
	}

	function overrideNightRestriction(): void {
		isNightOverrideActive.value = true
	}

	function resetParentalSettings(): void {
		isNightOverrideActive.value = false
		resetStoredSettings()
		resetPlaytimeSession()
	}

	function updateSessionLimitMinutes(minutes: number): void {
		parentalSettings.sessionLimitMinutes = minutes
		resetPlaytimeSession()
	}

	function registerOpenModal(): void {
		activeModalCount.value += 1
	}

	function unregisterOpenModal(): void {
		activeModalCount.value = Math.max(0, activeModalCount.value - 1)
	}

	function setGameplayActive(active: boolean): void {
		isGameplayActive.value = active
	}

	return {
		settings: parentalSettings,
		remainingPlaySeconds,
		cooldownRemainingSeconds,
		hasTimeLimit,
		isCooldownActive,
		isNightRestricted,
		isModalOpen,
		isGameplayActive,
		isGamePaused,
		isWarningZone,
		isCautionZone,
		advanceActivePlaytime,
		refreshCooldownClock,
		resetPlaytimeSession,
		overrideNightRestriction,
		resetParentalSettings,
		updateSessionLimitMinutes,
		registerOpenModal,
		unregisterOpenModal,
		setGameplayActive,
		isGameVisibleInLobby,
		toggleGameLobbyVisibility,
		formatDurationSeconds,
	}
}
