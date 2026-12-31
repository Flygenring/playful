import type {SupportedLocale} from './locale'
import type {BackdropThemePreference} from './graphics'

export interface ParentalChallenge {
	firstOperand: number
	secondOperand: number
	operator: '+' | '-'
	expectedAnswer: number
}

export interface ParentalSettings {
	locale: SupportedLocale
	playerName: string
	backdropTheme: BackdropThemePreference
	hiddenGameIds: Array<string>
	isMuted: boolean
	reducedMotion: boolean
	autoUpdateEnabled: boolean
	sessionLimitMinutes: number
	cooldownDurationMinutes: number
	requireChallengeForCooldownOverride: boolean
	nightRestrictionEnabled: boolean
	nightStartTime: string
	nightEndTime: string
}

export interface PersistedSessionState {
	remainingPlaySeconds: number
	cooldownEndsAtTimestamp: number | null
}
