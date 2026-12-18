export interface ParentalSettings {
	isMuted: boolean
	reducedMotion: boolean
	sessionLimitMinutes: number
	cooldownDurationMinutes: number
	requireArithmeticForCooldownOverride: boolean
}

export const STORAGE_KEY_PARENTAL_SETTINGS = 'playful.parentalSettings.v1'
export const STORAGE_KEY_SESSION_STATE = 'playful.sessionState.v1'

export const SESSION_LIMIT_OPTIONS_MINUTES = Array.of(0, 10, 15, 20, 30, 45, 60)
export const COOLDOWN_DURATION_OPTIONS_MINUTES = Array.of(5, 10, 15, 30)

export const DEFAULT_PARENTAL_SETTINGS: ParentalSettings = {
	isMuted: false,
	reducedMotion: false,
	sessionLimitMinutes: 20,
	cooldownDurationMinutes: 10,
	requireArithmeticForCooldownOverride: true,
}
