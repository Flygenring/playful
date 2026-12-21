import type {PopItLocale} from './types'

export const POP_IT_DANISH: PopItLocale = {
	title: 'Pop Balloner',
	description: 'Spræng svævende balloner fyldt med konfetti, eller stryg hen over sæbebobler.',
	settings: {
		optionsTitle: 'Indstillinger for Pop Balloner',
		openOptionsAria: 'Indstillinger for Pop Balloner',
		closeOptionsAria: 'Luk indstillinger',
		resetDefaults: 'Nulstil standarder',
		gameMode: {
			title: 'Spiltype',
			description: 'Tryk på farverige balloner eller stryg hen over sæbebobler',
			options: {
				balloons: 'Balloner',
				bubbles: 'Sæbebobler',
			},
		},
		confetti: {
			title: 'Ballonkonfetti',
			description: 'Skyd farverig konfetti ud, hver gang en ballon eller boble sprænger',
		},
		gentleSpeed: {
			title: 'Rolig svævefart',
			description: 'Balloner og bobler svæver langsommere opad for de mindste',
		},
	},
	play: {
		levelBadge: 'Bane {level}',
		progressBadge: '{popped} / {target}',
		scoreBadge: 'Point: {score}',
		bestScore: 'Bedst: {score}',
		taglinePrimary: 'Spræng de svævende balloner!',
		taglineSecondary: 'Skift til Sæbebobler i indstillinger for at stryge og poppe!',
		startAction: 'Start',
		levelCompleteTitle: 'Bane {level} klaret!',
		levelCompleteSubtitle: 'Gør klar til næste runde...',
		wellDonePlayer: 'Flot klaret, {name}!',
		done: 'Færdig',
	},
}
