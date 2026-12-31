import {
	BACKDROP_THEME_OPTIONS,
	DEFAULT_PARENTAL_SETTINGS,
	detectBrowserLocale,
	NIGHT_END_TIME,
	NIGHT_START_TIME,
	STORAGE_KEY_PARENTAL_SETTINGS,
	STORAGE_KEY_SESSION_STATE,
	SUPPORTED_LOCALES,
} from '@/constant/defaultSettings'
import type {BackdropThemePreference} from '@/type/graphics'
import type {SupportedLocale} from '@/type/locale'
import type {ParentalSettings, PersistedSessionState} from '@/type/parental'
import {readStoredJson, writeStoredJson} from './storage'
import {isValidTimeString} from './timeWindow'

export function loadParentalSettings(): ParentalSettings {
	const detectedLocale = detectBrowserLocale()
	const parsed = readStoredJson<Partial<ParentalSettings>>(STORAGE_KEY_PARENTAL_SETTINGS)
	if(!parsed) {
		return {...DEFAULT_PARENTAL_SETTINGS, locale: detectedLocale, hiddenGameIds: new Array<string>()}
	}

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
		autoUpdateEnabled: Boolean(parsed.autoUpdateEnabled ?? DEFAULT_PARENTAL_SETTINGS.autoUpdateEnabled),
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
		nightStartTime: isValidTimeString(parsed.nightStartTime) ? parsed.nightStartTime : NIGHT_START_TIME,
		nightEndTime: isValidTimeString(parsed.nightEndTime) ? parsed.nightEndTime : NIGHT_END_TIME,
	}
}

export function persistParentalSettings(settings: ParentalSettings): void {
	if(typeof document !== 'undefined') {
		document.documentElement.lang = settings.locale
	}
	writeStoredJson(STORAGE_KEY_PARENTAL_SETTINGS, settings)
}

export function loadPersistedSessionState(defaultPlaySeconds: number): PersistedSessionState {
	const parsed = readStoredJson<Partial<PersistedSessionState>>(STORAGE_KEY_SESSION_STATE)
	if(!parsed) {
		return {
			remainingPlaySeconds: defaultPlaySeconds,
			cooldownEndsAtTimestamp: null,
		}
	}

	return {
		remainingPlaySeconds:
			typeof parsed.remainingPlaySeconds === 'number'
				? Math.max(0, parsed.remainingPlaySeconds)
				: defaultPlaySeconds,
		cooldownEndsAtTimestamp:
			typeof parsed.cooldownEndsAtTimestamp === 'number'
				? parsed.cooldownEndsAtTimestamp
				: null,
	}
}

export function persistSessionState(state: PersistedSessionState): void {
	writeStoredJson(STORAGE_KEY_SESSION_STATE, state)
}
