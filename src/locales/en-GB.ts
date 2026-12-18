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

export const ENGLISH_BRITISH_DICTIONARY: LocaleDictionary = {
	appTitle: 'Playful',
	selectGameHeading: 'Choose a Game',
	lobby: {
		settingsButtonAriaLabel: 'Grown-Up Settings',
		previousPageAriaLabel: 'Previous games',
		nextPageAriaLabel: 'More games',
		pageIndicator: 'Page {current} of {total}',
		comingSoonBadge: 'Coming Soon',
		placeholderGameTitle: 'Adventure {number}',
	},
	parentalGate: {
		buttonLabel: 'Grown-Ups',
		title: 'For Grown-Ups',
		instructionHold: 'Press and hold the button below for 5 seconds, or solve the sum.',
		instructionArithmetic: 'Solve this sum to continue:',
		holdButtonText: 'Press and Hold',
		holdProgressLabel: 'Holding... {seconds}s left',
		arithmeticLabel: 'What is {first} {operator} {second}?',
		submitButton: 'Check Answer',
		incorrectAnswerFeedback: 'Not quite — please try again.',
		cancelButton: 'Back to Play',
	},
	parentalSettings: {
		title: 'Grown-Up Settings',
		soundEffectsLabel: 'Sound Effects',
		soundEffectsOn: 'On',
		soundEffectsMuted: 'Muted',
		reducedMotionLabel: 'Gentle Animations',
		reducedMotionDescription: 'Slows down background movement and visual effects.',
		sessionLimitLabel: 'Playtime Limit',
		unlimitedOption: 'No Limit',
		minutesSuffix: '{minutes} mins',
		cooldownDurationLabel: 'Break Duration',
		requireArithmeticOverrideLabel: 'Require sum to unlock break early',
		resetSessionButton: 'Restart Playtime Timer',
		closeButton: 'Done',
	},
	sessionTimer: {
		remainingLabel: 'Playtime left: {formatted}',
		cooldownTitle: 'Time for a Little Break',
		cooldownMessage: 'Great playing! Let us rest our eyes and stretch for a while.',
		cooldownRemainingLabel: 'Next play session in {formatted}',
		parentOverrideButton: 'Grown-Up Unlock',
	},
}
