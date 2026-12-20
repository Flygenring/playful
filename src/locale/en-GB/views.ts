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
		pageIndicator: 'Page {current} of {total}',
		placeholderTitle: 'Adventure {number}',
	},
	game: {
		aria: {
			exit: 'Back to games',
		},
		missing: 'This adventure is not ready yet.',
	},
}

