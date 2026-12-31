import type {LocaleDictionary} from '@/type/locale'

export const PARENTAL: LocaleDictionary['parental'] = {
	gate: {
		title: 'For Grown-Ups',
		challenge: {
			prompt: 'What is {first} {operator} {second}?',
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
		night: {
			title: 'Time for Sleep!',
			message: 'The games are resting for the night. Come back in the morning!',
			opensAt: 'Games open again at {time}',
			parentOverride: 'Grown-Up Unlock',
		},
		parentOverride: 'Grown-Up Unlock',
	},
	settings: {
		title: 'Grown-Up Settings',
		playerName: {
			title: 'Player Name',
			description: 'Optional first name used for friendly greetings.',
			placeholder: 'Enter name',
			titleCaseSuggestion: 'Use "{suggested}" instead?',
		},
		language: {
			title: 'Language',
			options: {
				'en-GB': 'English (UK)',
				'da-DK': 'Dansk',
			},
		},
		backdropTheme: {
			title: 'Lobby Sky & Scenery',
			options: {
				auto: 'Automatic (Time of Day)',
				morning: 'Morning',
				day: 'Day',
				evening: 'Evening',
				night: 'Night',
			},
		},
		nightRestriction: {
			title: 'Night-Time Play Lock',
			description: 'Pause all games automatically during bedtime hours',
			startLabel: 'Bedtime starts',
			endLabel: 'Morning opens',
		},
		requireOverride: 'Require sum to unlock break early',
		soundEffects: {
			title: 'Sound Effects',
			on: 'On',
			muted: 'Muted',
		},
		reducedMotion: {
			title: 'Gentle Animations',
			description: 'Slows down background movement and visual effects.',
		},
		autoUpdate: {
			title: 'Automatic App Updates',
			description: 'Check for and download app updates automatically when online.',
		},
		sessionLimit: {
			title: 'Playtime Limit',
			unlimitedOption: 'No Limit',
			minutesSuffix: '{minutes} mins',
		},
		cooldown: {
			duration: 'Break Duration',
		},
		resetScores: 'Reset Scores',
		scoresResetConfirmation: 'Scores Cleared',
		resetSession: 'Restart Play Timer',
		close: 'Done',
	},
}
