import type {SupportedLocale} from '@/type/locale'
import type {BackdropThemePreference} from '@/type/graphics'
import type {ParentalSettings} from '@/type/parental'

export const STORAGE_KEY_PARENTAL_SETTINGS = 'playful.parentalSettings.v1'
export const STORAGE_KEY_SESSION_STATE = 'playful.sessionState.v1'

export const SUPPORTED_LOCALES: ReadonlyArray<SupportedLocale> = Array.of('en-GB', 'da-DK')
export const BACKDROP_THEME_OPTIONS: ReadonlyArray<BackdropThemePreference> = Array.of(
	'auto',
	'morning',
	'day',
	'evening',
	'night',
)

export const NIGHT_START_TIME = '19:30'
export const NIGHT_END_TIME = '07:00'

export const SESSION_LIMIT_OPTIONS_MINUTES = Array.of(0, 10, 15, 20, 30, 45, 60)
export const COOLDOWN_DURATION_OPTIONS_MINUTES = Array.of(5, 10, 15, 30)

export function detectBrowserLocale(): SupportedLocale {
	if(typeof navigator === 'undefined') {
		return 'en-GB'
	}
	const preferredLanguage = navigator.language.toLowerCase()
	return preferredLanguage.startsWith('da') ? 'da-DK' : 'en-GB'
}

export const DEFAULT_PARENTAL_SETTINGS: ParentalSettings = {
	locale: 'en-GB',
	playerName: '',
	backdropTheme: 'auto',
	hiddenGameIds: [],
	isMuted: false,
	reducedMotion: false,
	autoUpdateEnabled: true,
	sessionLimitMinutes: 20,
	cooldownDurationMinutes: 5,
	requireChallengeForCooldownOverride: true,
	nightRestrictionEnabled: false,
	nightStartTime: NIGHT_START_TIME,
	nightEndTime: NIGHT_END_TIME,
}
