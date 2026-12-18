import type {LocaleDictionary} from '@/types/locale'

export const ENGLISH_BRITISH_DICTIONARY: LocaleDictionary = {
	appTitle: 'Playful',
	selectGameHeading: 'Choose a Game',
	lobby: {
		settingsButtonAriaLabel: 'Settings',
		previousPageAriaLabel: 'Previous games',
		nextPageAriaLabel: 'More games',
		pageIndicator: 'Page {current} of {total}',
		comingSoonBadge: 'Coming Soon',
		placeholderGameTitle: 'Adventure {number}',
	},
	parentalGate: {
		buttonLabel: 'Grown-Ups',
		title: 'For Grown-Ups',
		instructionArithmetic: 'Solve this sum to continue:',
		arithmeticLabel: 'What is {first} {operator} {second}?',
		submitButton: 'Check Answer',
		incorrectAnswerFeedback: 'Not quite — please try again.',
		cancelButton: 'Back to Play',
	},
	generalSettings: {
		title: 'Settings',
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
