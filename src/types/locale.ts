export interface LocaleDictionary {
	appTitle: string
	selectGameHeading: string
	lobby: {
		settingsButtonAriaLabel: string
		previousPageAriaLabel: string
		nextPageAriaLabel: string
		pageIndicator: string
		comingSoonBadge: string
		placeholderGameTitle: string
	}
	parentalGate: {
		buttonLabel: string
		title: string
		instructionHold: string
		instructionArithmetic: string
		holdButtonText: string
		holdProgressLabel: string
		arithmeticLabel: string
		submitButton: string
		incorrectAnswerFeedback: string
		cancelButton: string
	}
	parentalSettings: {
		title: string
		soundEffectsLabel: string
		soundEffectsOn: string
		soundEffectsMuted: string
		reducedMotionLabel: string
		reducedMotionDescription: string
		sessionLimitLabel: string
		unlimitedOption: string
		minutesSuffix: string
		cooldownDurationLabel: string
		requireArithmeticOverrideLabel: string
		resetSessionButton: string
		closeButton: string
	}
	sessionTimer: {
		remainingLabel: string
		cooldownTitle: string
		cooldownMessage: string
		cooldownRemainingLabel: string
		parentOverrideButton: string
	}
}
