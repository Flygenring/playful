import {computed, reactive, ref, watch} from 'vue'
import {
	BACKDROP_THEME_OPTIONS,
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

export interface StoredDataEntry {
	key: string
	value: unknown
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
 * modal pause tracking, and cooldown break locks persisted locally in `localStorage`.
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
	const isModalOpen = computed(() => activeModalCount.value > 0)
	const isGamePaused = computed(() => isCooldownActive.value || isModalOpen.value)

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

	function advanceActivePlaytime(deltaSeconds: number): void {
		currentTimestamp.value = Date.now()

		if(cooldownEndsAtTimestamp.value !== null && currentTimestamp.value >= cooldownEndsAtTimestamp.value) {
			resetPlaytimeSession()
			return
		}

		if(!hasTimeLimit.value || isCooldownActive.value) {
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
		currentTimestamp.value = Date.now()
		if(cooldownEndsAtTimestamp.value !== null && currentTimestamp.value >= cooldownEndsAtTimestamp.value) {
			resetPlaytimeSession()
		}
	}

	function resetPlaytimeSession(): void {
		cooldownEndsAtTimestamp.value = null
		remainingPlaySeconds.value = parentalSettings.sessionLimitMinutes * SECONDS_PER_MINUTE
		persistSessionState()
	}

	function resetParentalSettings(): void {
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
		isModalOpen,
		isGameplayActive,
		isGamePaused,
		isWarningZone,
		isCautionZone,
		advanceActivePlaytime,
		refreshCooldownClock,
		resetPlaytimeSession,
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
