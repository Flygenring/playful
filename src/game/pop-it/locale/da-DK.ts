import type {PopItLocale} from './types'

export const POP_IT_DANISH: PopItLocale = {
	title: 'Pop Balloner',
	description: 'Spræng svævende balloner fyldt med konfetti, og stryg hen over sæbebobler.',
	settings: {
		optionsTitle: 'Indstillinger for Pop Balloner',
		openOptionsAria: 'Indstillinger for Pop Balloner',
		closeOptionsAria: 'Luk indstillinger',
		resetDefaults: 'Nulstil standarder',
		bubbles: {
			title: 'Sæbebobler',
			description: 'Tilføj sæbebobler, der sprænger når du stryger hen over dem',
		},
		confetti: {
			title: 'Ballonkonfetti',
			description: 'Skyd farverig konfetti ud, hver gang en ballon sprænger',
		},
		gentleSpeed: {
			title: 'Rolig svævefart',
			description: 'Ballonerne svæver langsommere opad for de mindste',
		},
	},
	play: {
		levelBadge: 'Bane {level}',
		progressBadge: '{popped} / {target}',
		scoreBadge: 'Point: {score}',
		bestScore: 'Bedst: {score}',
		taglinePrimary: 'Spræng de svævende balloner!',
		taglineSecondary: 'Stryg gennem sæbeboblerne for ekstra pop!',
		startAction: 'Start',
		levelCompleteTitle: 'Bane {level} klaret!',
		levelCompleteSubtitle: 'Gør klar til næste flok balloner...',
		wellDonePlayer: 'Flot klaret, {name}!',
		done: 'Færdig',
	},
}
