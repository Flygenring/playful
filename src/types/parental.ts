export interface ParentalSettings {
	isMuted: boolean
	reducedMotion: boolean
	sessionLimitMinutes: number
	cooldownDurationMinutes: number
	requireArithmeticForCooldownOverride: boolean
}

export interface PersistedSessionState {
	remainingPlaySeconds: number
	cooldownEndsAtTimestamp: number | null
}

export interface ArithmeticChallenge {
	firstOperand: number
	secondOperand: number
	operator: '+' | '-'
	expectedAnswer: number
}

export interface ParentalGateProps {
	allowHoldBypass?: boolean
}
