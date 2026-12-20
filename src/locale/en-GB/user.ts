import type {LocaleDictionary} from '@/type/locale'

export const USER: LocaleDictionary['user'] = {
	session: {},
	settings: {
		title: 'Settings',
	},
	help: {
		title: 'About Playful',
		languageLabel: 'Preview language',
		howToUse: {
			heading: 'How to Use Playful',
			items: Array.of(
				'Tap any game card in the lobby to start playing immediately.',
				'Swipe up or down—or use the yellow arrows—when more than six games are available.',
				'Tap the grey settings cog once to toggle sound effects or gentle animations.',
				'Press and hold the grey settings cog for 5 seconds, then solve the sum to open Grown-Up Settings for language, playtime limits, and break durations.',
			),
		},
		features: {
			heading: 'Key Features',
			items: Array.of(
				'100% offline-ready with zero adverts, external links, or tracking.',
				'Multi-touch and palm-friendly controls designed specifically for tablets and phones.',
				'Automatic pause when locking the screen or switching apps so playtime is never wasted.',
				'All settings and high scores stay safely on this device.',
			),
		},
		games: {
			heading: 'Included Games',
		},
		close: 'Done',
	},
}
