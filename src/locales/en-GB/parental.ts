import type {LocaleDictionary} from '@/types/locale'

export const PARENTAL: LocaleDictionary['parental'] = {
	gate: {
		title: 'For Grown-Ups',
		arithmetic: {
			label: 'What is {first} {operator} {second}?',
			instruction: 'Solve this sum to continue:',
			incorrectAnswer: 'Not quite — please try again.',
		},
		submit: 'Check Answer',
		cancel: 'Back to Play',
	},
	session: {
		play: {
			remaining: 'Playtime left: {formatted}',
		},
		cooldown: {
			title: 'Time for a Little Break',
			message: 'Great playing! Let us rest our eyes and stretch for a while.',
			remaining: 'Next play session in {formatted}',
		},
		parentOverride: 'Grown-Up Unlock',
	},
	settings: {
		title: 'Grown-Up Settings',
		requireOverride: 'Require sum to unlock break early',
		soundEffects: {
			label: 'Sound Effects',
			on: 'On',
			muted: 'Muted',
		},
		reducedMotion: {
			label: 'Gentle Animations',
			description: 'Slows down background movement and visual effects.',
		},
		sessionLimit: {
			label: 'Playtime Limit',
			unlimitedOption: 'No Limit',
			minutesSuffix: '{minutes} mins',
		},
		cooldown: {
			duration: 'Break Duration',
		},
		resetSession: 'Restart Playtime Timer',
		close: 'Done',
	},
}

