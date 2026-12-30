import type {AbcSnakeLocale} from './types'

export const ABC_SNAKE_DANISH: AbcSnakeLocale = {
	title: 'ABC Slange',
	description: 'Styr den plettede grønne slange og spis bogstaver og tal i rækkefølge.',
	settings: {
		optionsTitle: 'Indstillinger for ABC Slange',
		openOptionsAria: 'Indstillinger for ABC Slange',
		closeOptionsAria: 'Luk indstillinger',
		resetDefaults: 'Nulstil standarder',
		gameMode: {
			title: 'Spiltype',
			description: 'Spis alfabetet A–Å, tæl 1–30 eller spis frit i Fri leg',
			options: {
				letters: 'Bogstaver A–Å',
				numbers: 'Tal 1–30',
				'free-play': 'Fri leg',
			},
		},
		gentleSpeed: {
			title: 'Rolig slangetempo',
			description: 'Langsommere fart og blødere sving for de mindste',
		},
		confetti: {
			title: 'Hapse-konfetti',
			description: 'Skyd farverige figurer ud, hver gang slangen spiser en klods',
		},
		highlightNext: {
			title: 'Fremhæv næste klods',
			description: 'Vis en lysende ring omkring den næste klods i rækken'
		},
		spawnBehindSnake: {
			title: 'Klodser bag halen',
			description: 'Slip nye klodser ud bag slangen med sjove lyde i stedet for tilfældige steder',
		},
	},
	play: {
		nextBadge: 'Næste: {symbol}',
		progressBadge: '{collected} / {total}',
		scoreBadge: 'Point: {score}',
		bestScore: 'Bedst: {score}',
		lettersTaglinePrimary: 'Styr den sultne slange fra A til Å!',
		lettersTaglineSecondary: 'Tryk eller træk hvor som helst for at styre mod det lysende bogstav!',
		numbersTaglinePrimary: 'Tæl fra 1 til 30 sammen med slangen!',
		numbersTaglineSecondary: 'Tryk eller træk hvor som helst for at styre mod det næste tal!',
		freePlayTaglinePrimary: 'Bugt dig afsted og spis lige de klodser, du vil!',
		freePlayTaglineSecondary: 'Tryk eller træk hvor som helst på engen for at styre!',
		startAction: 'Start',
		resumeAction: 'Fortsæt',
		turnLeftAria: 'Drej til venstre',
		turnRightAria: 'Drej til højre',
		sequenceCompleteTitle: 'Hele rækken klaret!',
		sequenceCompleteSubtitle: 'Gør klar til en ny runde...',
		wellDonePlayer: 'Sejt styret, {name}!',
		done: 'Færdig',
	},
}
