import type {LocaleDictionary} from '@/type/locale'

export const USER: LocaleDictionary['user'] = {
	session: {},
	settings: {
		title: 'Indstillinger',
	},
	help: {
		title: 'Om Playful',
		languageLabel: 'Forhåndsvis sprog',
		howToUse: {
			heading: 'Sådan bruges Playful',
			items: Array.of(
				'Tryk på et hvilket som helst spilkort på forsiden for at gå i gang med det samme.',
				'Stryg op eller ned — eller brug de gule pile — når der er flere end seks spil.',
				'Tryk én gang på det grå tandhjul for at slå lydeffekter eller rolige animationer til og fra.',
				'Hold det grå tandhjul inde i 5 sekunder, og løs regnestykket for at åbne Voksenindstillinger med sprog, tidsgrænser og pauselængde.',
			),
		},
		features: {
			heading: 'Funktioner',
			items: Array.of(
				'Virker helt offline uden reklamer, eksterne links eller sporing.',
				'Berøringsvenlig styring bygget til både tablets og telefoner.',
				'Sætter automatisk spilletid på pause, når skærmen låses eller appen skiftes.',
				'Alle indstillinger og rekorder gemmes udelukkende lokalt på enheden.',
			),
		},
		games: {
			heading: 'Spil i appen',
		},
		close: 'Færdig',
	},
}
