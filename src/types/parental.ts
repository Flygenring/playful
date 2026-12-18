export interface ParentalChallenge {
	firstOperand: number
	secondOperand: number
	operator: '+' | '-'
	expectedAnswer: number
}

export interface ParentalSettings {
	isMuted: boolean
	reducedMotion: boolean
	sessionLimitMinutes: number
	cooldownDurationMinutes: number
	requireChallengeForCooldownOverride: boolean
}

export interface PersistedSessionState {
	remainingPlaySeconds: number
	cooldownEndsAtTimestamp: number | null
}
