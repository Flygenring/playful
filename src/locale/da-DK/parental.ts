import type {LocaleDictionary} from '@/type/locale'

export const PARENTAL: LocaleDictionary['parental'] = {
	gate: {
		title: 'For voksne',
		challenge: {
			prompt: 'Hvad er {first} {operator} {second}?',
			instruction: 'Løs regnestykket for at fortsætte:',
			incorrectAnswer: 'Ikke helt — prøv igen.',
		},
		submit: 'Tjek svar',
		cancel: 'Tilbage til leg',
	},
	session: {
		play: {
			remaining: 'Spilletid tilbage: {formatted}',
		},
		cooldown: {
			title: 'Tid til en lille pause',
			message: 'Godt spillet! Lad os hvile øjnene og strække benene lidt.',
			remaining: 'Næste spilletid om {formatted}',
		},
		parentOverride: 'Voksen-oplåsning',
	},
	settings: {
		title: 'Voksenindstillinger',
		playerName: {
			title: 'Spillernavn',
			description: 'Valgfrit fornavn til venlige hilsner i appen.',
			placeholder: 'Skriv navn',
			titleCaseSuggestion: 'Brug "{suggested}" i stedet?',
		},
		language: {
			title: 'Sprog',
			options: {
				'en-GB': 'English (UK)',
				'da-DK': 'Dansk',
			},
		},
		backdropTheme: {
			title: 'Himmel og landskab',
			options: {
				auto: 'Automatisk (tid på dagen)',
				morning: 'Morgen',
				day: 'Dag',
				evening: 'Aften',
				night: 'Nat',
			},
		},
		requireOverride: 'Kræv regnestykke for at afslutte pause tidligt',
		soundEffects: {
			title: 'Lydeffekter',
			on: 'Til',
			muted: 'Slået fra',
		},
		reducedMotion: {
			title: 'Rolige animationer',
			description: 'Dæmper baggrundsbevægelser og visuelle effekter.',
		},
		sessionLimit: {
			title: 'Tidsgrænse',
			unlimitedOption: 'Ingen grænse',
			minutesSuffix: '{minutes} min.',
		},
		cooldown: {
			duration: 'Pauselængde',
		},
		resetScores: 'Nulstil gemte rekorder',
		scoresResetConfirmation: 'Rekorder nulstillet',
		resetSession: 'Nulstil spilletid',
		close: 'Færdig',
	},
}
