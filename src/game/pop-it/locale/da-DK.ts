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
		balloonsTaglinePrimary: 'Spræng de svævende balloner!',
		balloonsTaglineSecondary: 'Skift til Sæbebobler i indstillinger for at stryge og poppe!',
		bubblesTaglinePrimary: 'Stryg hen over de glimtende sæbebobler!',
		bubblesTaglineSecondary: 'Skift til Balloner i indstillinger for at trykke og poppe!',
		startAction: 'Start',
		resumeAction: 'Fortsæt',
		levelCompleteTitle: 'Bane {level} klaret!',
		levelCompleteSubtitle: 'Gør klar til næste runde...',
		wellDonePlayer: 'Flot klaret, {name}!',
		done: 'Færdig',
	},
}
