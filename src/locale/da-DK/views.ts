import type {LocaleDictionary} from '@/type/locale'

export const VIEWS: LocaleDictionary['views'] = {
	lobby: {
		aria: {
			settingsButton: 'Indstillinger',
			previousPage: 'Forrige spil',
			nextPage: 'Flere spil',
			helpTrigger: 'Hjælp og om appen',
		},
		selectGame: 'Vælg et spil',
		welcomePlayer: 'Velkommen tilbage, {name}!',
		pageIndicator: 'Side {current} af {total}',
		placeholderTitle: 'Eventyr {number}',
	},
	game: {
		aria: {
			exit: 'Tilbage til spil',
		},
		missing: 'Dette eventyr er ikke klar endnu.',
	},
}
