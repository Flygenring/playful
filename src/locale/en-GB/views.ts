import type {LocaleDictionary} from '@/type/locale'

export const VIEWS: LocaleDictionary['views'] = {
	lobby: {
		aria: {
			settingsButton: 'Settings',
			previousPage: 'Previous games',
			nextPage: 'More games',
			helpTrigger: 'Help and about',
		},
		selectGame: 'Choose a Game',
		welcomePlayer: 'Welcome back, {name}!',
		pageIndicator: 'Page {current} of {total}',
		placeholderTitle: 'Adventure {number}',
	},
	help: {
		title: 'About Playful',
		languageAria: 'Preview language',
		tabs: {
			about: 'About',
			help: 'Help',
			games: 'Games',
		},
		howToUse: {
			heading: 'How to Use Playful',
			items: Array.of(
				'Tap any game card in the lobby to start playing immediately.',
				'Swipe up or down—or use the yellow arrows—when more than six games are available.',
				'Tap the grey settings cog once to toggle sound effects or gentle animations.',
				'Use the Games tab in this guide to choose which games appear in the lobby.',
				'Press and hold the grey settings cog for 5 seconds, then solve the sum to open Grown-Up Settings for player name, language, playtime limits, and break durations.',
			),
		},
		features: {
			heading: 'Key Features',
			items: Array.of(
				'100% offline-ready with zero adverts, external links, or tracking.',
				'Multi-touch and palm-friendly controls designed specifically for tablets and phones.',
				'Automatic pause when locking the screen or switching apps so playtime is never wasted.',
				'Optional player name greetings, customisable lobby games, and local-only high scores.',
			),
		},
		install: {
			title: 'Add to Home Screen',
			summary: 'Install this app on your tablet or phone for full-screen offline play.',
			platforms: Array.of(
				{
					name: 'iPad & iPhone (Chrome & Safari)',
					steps: 'Tap the Share icon in the browser bar, then choose Add to Home Screen.',
				},
				{
					name: 'Android (Brave & Chrome)',
					steps: 'Tap the browser menu (⋮), then choose Add to Home Screen or Install App.',
				},
			),
		},
		games: {
			heading: 'Included Games',
			summary: 'Choose which games appear in the lobby.',
			lobbyToggleAria: 'Show {title} in lobby',
		},
		close: 'Done',
	},
	game: {
		aria: {
			exit: 'Back to games',
		},
		missing: 'This adventure is not ready yet.',
	},
}

