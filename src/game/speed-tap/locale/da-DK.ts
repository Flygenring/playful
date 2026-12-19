import type {SpeedTapLocale} from './types'

export const SPEED_TAP_DANISH: SpeedTapLocale = {
	title: 'Hurtig Tryk',
	settings: {
		roundOptionsTitle: 'Indstillinger for Hurtig Tryk',
		openOptionsAria: 'Indstillinger for Hurtig Tryk',
		closeOptionsAria: 'Luk indstillinger',
		resetDefaults: 'Nulstil standarder',
		duration: {
			title: 'Rundelængde',
			description: 'Vælg hvor længe hver runde varer',
		},
		countdown: {
			title: '3-2-1 Nedtælling',
			description: 'Kort gør-klar-nedtælling før uret starter',
		},
		progress: {
			title: 'Nedtællingsring',
			description: 'Animeret tidsring rundt om trykcirklen',
		},
		tapTarget: {
			title: 'Tryk på hele skærmen',
			description: 'Tæl tryk overalt i spilleområdet, ikke kun i cirklen',
		},
		rhythmGraph: {
			title: 'Tryk pr. sekund og rytmegraf',
			description: 'Vis gennemsnitsfart, hurtigste spurt og rytmelinje',
		},
		scoringTiers: {
			title: 'Milepælsrækker',
			description: 'Vis sjove fart-titler på resultatskærmen',
		},
		confetti: {
			title: 'Festkonfetti',
			description: 'Skyd farverige figurer ud ved hvert tryk og ny rekord',
		},
	},
	ranks: {
		rocket: {
			title: 'Du er virkeligt god',
			detail: 'Næsten nok til en rigtig rekord.',
		},
		sparkler: {
			title: 'Du er ret god',
			detail: 'Du fik mellem-mange point.',
		},
		cloud: {
			title: 'Du prøvede',
			detail: 'Du satte da spillet i gang.',
		},
	},
	play: {
		bestScore: 'Bedst: {score}',
		done: 'Færdig',
		unlimitedOption: 'Ubegrænset',
		secondsSuffix: '{seconds}s',
		taglinePrimary: 'Hvor mange gange kan du trykke?',
		taglineSecondary: 'Tryk så hurtigt dine fingre kan!',
		defaultTargetLine: 'Prøv at få mere end {target}!',
		startAction: 'Start',
		countdownPrompt: 'Få fingrene klar...',
		tapAction: 'TRYK!',
		finishRound: 'Afslut runde',
		screenWideHint: 'Tryk hvor som helst på skærmen!',
		newRecordBadge: 'Ny rekord!',
		superFastBadge: 'Orhh, der var fart på!',
		tryAgainAction: 'Prøv igen',
		averageSpeedLabel: 'GENNEMSNITSFART',
		peakBurstLabel: 'HURTIGSTE SPURT',
		tapsPerSecondUnit: 'tryk/s',
		sparklineAria: 'Trykrytme over {duration}',
		recordShatteredTitle: 'DU FIK VILDT MANGE!',
		recordShatteredDetail: 'Du er den allerbedste.',
	},
}
