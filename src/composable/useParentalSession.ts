import {computed, reactive, ref, watch} from 'vue'
import {
	BACKDROP_THEME_OPTIONS,
	NIGHT_END_TIME,
	NIGHT_START_TIME,
	DEFAULT_PARENTAL_SETTINGS,
	detectBrowserLocale,
	STORAGE_KEY_PARENTAL_SETTINGS,
	STORAGE_KEY_SESSION_STATE,
	SUPPORTED_LOCALES,
} from '@/constant/defaultSettings'
import {SESSION_CAUTION_THRESHOLD_SECONDS, SESSION_WARNING_THRESHOLD_SECONDS} from '@/constant/interface'
import {MILLISECONDS_PER_MINUTE, MILLISECONDS_PER_SECOND, SECONDS_PER_MINUTE} from '@/constant/time'
import type {BackdropThemePreference} from '@/type/graphics'
import type {SupportedLocale} from '@/type/locale'
import type {ParentalSettings, PersistedSessionState} from '@/type/parental'

const TIME_STRING_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const DEFAULT_NIGHT_START_MINUTES = 19 * SECONDS_PER_MINUTE + 30
const DEFAULT_NIGHT_END_MINUTES = 7 * SECONDS_PER_MINUTE

export interface StoredDataEntry {
	key: string
	value: unknown
}

export function parseTimeToMinutes(timeValue: string, fallbackMinutes: number): number {
	const match = TIME_STRING_PATTERN.exec(timeValue.trim())
	if(!match) {
		return fallbackMinutes
	}
	const hours = Number(match[1])
	const minutes = Number(match[2])
	return hours * SECONDS_PER_MINUTE + minutes
}

export function isTimeWithinNightWindow(
	currentMinutes: number,
	startMinutes: number,
	endMinutes: number,
): boolean {
	if(startMinutes === endMinutes) {
		return false
	}
	if(startMinutes > endMinutes) {
		// Overnight range (e.g. 19:30 -> 07:00)
		return currentMinutes >= startMinutes || currentMinutes < endMinutes
	}
	// Same-day range (e.g. 13:00 -> 15:00)
	return currentMinutes >= startMinutes && currentMinutes < endMinutes
}

export function collectStoredApplicationData(): Array<StoredDataEntry> {
	const entries = new Array<StoredDataEntry>()
	try {
		for(let index = 0; index < localStorage.length; index += 1) {
			const key = localStorage.key(index)
			if(!key || !key.startsWith('playful.')) {
				continue
			}
			const rawValue = localStorage.getItem(key)
			if(rawValue === null) {
				continue
			}
			try {
				entries.push({key, value: JSON.parse(rawValue)})
			} catch {
				entries.push({key, value: rawValue})
			}
		}
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
	return entries.sort((first, second) => first.key.localeCompare(second.key))
}

export function clearAllPlayfulStorageKeys(): void {
	try {
		const keysToRemove = new Array<string>()
		for(let index = 0; index < localStorage.length; index += 1) {
			const key = localStorage.key(index)
			if(key?.startsWith('playful.')) {
				keysToRemove.push(key)
			}
		}
		for(const key of keysToRemove) {
			localStorage.removeItem(key)
		}
	} catch {
		// Ignore storage access errors
	}
}

function loadSettingsFromStorage(): ParentalSettings {
	const detectedLocale = detectBrowserLocale()
	try {
		const rawValue = localStorage.getItem(STORAGE_KEY_PARENTAL_SETTINGS)
		if(!rawValue) {
			return {...DEFAULT_PARENTAL_SETTINGS, locale: detectedLocale}
		}

		const parsed = JSON.parse(rawValue) as Partial<ParentalSettings>
		const storedLocale = SUPPORTED_LOCALES.includes(parsed.locale as SupportedLocale)
			? (parsed.locale as SupportedLocale)
			: detectedLocale
		const storedBackdropTheme = BACKDROP_THEME_OPTIONS.includes(
			parsed.backdropTheme as BackdropThemePreference,
		)
			? (parsed.backdropTheme as BackdropThemePreference)
			: DEFAULT_PARENTAL_SETTINGS.backdropTheme

		const storedNightStart =
			typeof parsed.nightStartTime === 'string' && TIME_STRING_PATTERN.test(parsed.nightStartTime)
				? parsed.nightStartTime
				: NIGHT_START_TIME
		const storedNightEnd =
			typeof parsed.nightEndTime === 'string' && TIME_STRING_PATTERN.test(parsed.nightEndTime)
				? parsed.nightEndTime
				: NIGHT_END_TIME

		return {
			locale: storedLocale,
			playerName:
				typeof parsed.playerName === 'string'
					? parsed.playerName.trim()
					: DEFAULT_PARENTAL_SETTINGS.playerName,
			backdropTheme: storedBackdropTheme,
			hiddenGameIds: Array.isArray(parsed.hiddenGameIds)
				? Array.from(new Set(parsed.hiddenGameIds.filter((value): value is string => typeof value === 'string')))
				: new Array<string>(),
			isMuted: Boolean(parsed.isMuted ?? DEFAULT_PARENTAL_SETTINGS.isMuted),
			reducedMotion: Boolean(parsed.reducedMotion ?? DEFAULT_PARENTAL_SETTINGS.reducedMotion),
			sessionLimitMinutes:
				typeof parsed.sessionLimitMinutes === 'number'
					? parsed.sessionLimitMinutes
					: DEFAULT_PARENTAL_SETTINGS.sessionLimitMinutes,
			cooldownDurationMinutes:
				typeof parsed.cooldownDurationMinutes === 'number'
					? parsed.cooldownDurationMinutes
					: DEFAULT_PARENTAL_SETTINGS.cooldownDurationMinutes,
			requireChallengeForCooldownOverride: Boolean(
				parsed.requireChallengeForCooldownOverride ??
				DEFAULT_PARENTAL_SETTINGS.requireChallengeForCooldownOverride,
			),
			nightRestrictionEnabled: Boolean(
				parsed.nightRestrictionEnabled ?? DEFAULT_PARENTAL_SETTINGS.nightRestrictionEnabled,
			),
			nightStartTime: storedNightStart,
			nightEndTime: storedNightEnd,
		}
	} catch {
		return {...DEFAULT_PARENTAL_SETTINGS, locale: detectedLocale}
	}
}

const parentalSettings = reactive<ParentalSettings>(loadSettingsFromStorage())
const remainingPlaySeconds = ref<number>(parentalSettings.sessionLimitMinutes * SECONDS_PER_MINUTE)
const cooldownEndsAtTimestamp = ref<number | null>(null)
const currentTimestamp = ref<number>(Date.now())
const activeModalCount = ref<number>(0)
const isGameplayActive = ref<boolean>(false)
const isNightOverrideActive = ref<boolean>(false)

function loadSessionStateFromStorage(): void {
	try {
		const rawValue = localStorage.getItem(STORAGE_KEY_SESSION_STATE)
		if(!rawValue) {
			return
		}
		const parsed = JSON.parse(rawValue) as Partial<PersistedSessionState>
		if(typeof parsed.remainingPlaySeconds === 'number') {
			remainingPlaySeconds.value = Math.max(0, parsed.remainingPlaySeconds)
		}
		if(typeof parsed.cooldownEndsAtTimestamp === 'number') {
			cooldownEndsAtTimestamp.value = parsed.cooldownEndsAtTimestamp
		}
	} catch {
		// Fallback to fresh session defaults
	}
}

loadSessionStateFromStorage()

function persistSettings(): void {
	if(typeof document !== 'undefined') {
		document.documentElement.lang = parentalSettings.locale
	}

	try {
		localStorage.setItem(STORAGE_KEY_PARENTAL_SETTINGS, JSON.stringify(parentalSettings))
	} catch {
		// Ignore storage quota errors in restricted browsing modes
	}
}

function persistSessionState(): void {
	try {
		const payload: PersistedSessionState = {
			remainingPlaySeconds: remainingPlaySeconds.value,
			cooldownEndsAtTimestamp: cooldownEndsAtTimestamp.value,
		}
		localStorage.setItem(STORAGE_KEY_SESSION_STATE, JSON.stringify(payload))
	} catch {
		// Ignore storage quota errors
	}
}

watch(parentalSettings, persistSettings, {deep: true, immediate: true})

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
 * Formats a duration in seconds as a zero-padded `MM:SS` string.
 */
export function formatDurationSeconds(totalSeconds: number): string {
	const safeSeconds = Math.max(0, Math.ceil(totalSeconds))
	const minutes = Math.floor(safeSeconds / SECONDS_PER_MINUTE)
	const seconds = safeSeconds % SECONDS_PER_MINUTE
	return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Provides singleton reactive state for parental settings, active playtime countdowns,
 * bedtime restrictions, modal pause tracking, and cooldown break locks persisted locally in `localStorage`.
 */
export function useParentalSession() {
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
		const now = new Date(currentTimestamp.value)
		const currentMinutes = now.getHours() * SECONDS_PER_MINUTE + now.getMinutes()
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
		persistSessionState()
	}

	function refreshCooldownClock(): void {
		syncWallClock()
	}

	function resetPlaytimeSession(): void {
		cooldownEndsAtTimestamp.value = null
		remainingPlaySeconds.value = parentalSettings.sessionLimitMinutes * SECONDS_PER_MINUTE
		persistSessionState()
	}

	function overrideNightRestriction(): void {
		isNightOverrideActive.value = true
	}

	function resetParentalSettings(): void {
		isNightOverrideActive.value = false
		Object.assign(parentalSettings, {
			...DEFAULT_PARENTAL_SETTINGS,
			locale: detectBrowserLocale(),
			hiddenGameIds: new Array<string>(),
		})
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

	function isGameVisibleInLobby(gameId: string): boolean {
		return !parentalSettings.hiddenGameIds.includes(gameId)
	}

	function toggleGameLobbyVisibility(gameId: string, totalRegisteredGames: number): void {
		const currentlyHidden = parentalSettings.hiddenGameIds.includes(gameId)
		if(currentlyHidden) {
			parentalSettings.hiddenGameIds = parentalSettings.hiddenGameIds.filter((id) => id !== gameId)
			return
		}

		const currentlyHiddenCount = parentalSettings.hiddenGameIds.length
		if(totalRegisteredGames - currentlyHiddenCount <= 1) {
			return
		}

		parentalSettings.hiddenGameIds = Array.from(new Set(parentalSettings.hiddenGameIds.concat(gameId)))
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
