import type {StarRacerLocale} from './types'

export const STAR_RACER_DANISH: StarRacerLocale = {
	title: 'Stjerneræs',
	description: 'Kør over grønne bakker og saml skinnende guldstjerner.',
	vehiclePicker: {
		title: 'Vælg et køretøj',
		openAria: 'Vælg et køretøj',
		closeAria: 'Luk køretøjsvælger',
		names: {
			car: 'Hurtig bil',
			tractor: 'Bakketraktor',
		},
	},
	settings: {
		optionsTitle: 'Indstillinger for Stjerneræs',
		openOptionsAria: 'Indstillinger for Stjerneræs',
		closeOptionsAria: 'Luk indstillinger',
		resetDefaults: 'Nulstil standarder',
		hopControl: {
			title: 'Hoppepil',
			description: 'Vis hoppepilen til venstre, så bilen kan springe op efter høje stjerner',
		},
		gentleSpeed: {
			title: 'Rolig kørehastighed',
			description: 'Langsommere fart og blødere hop for de mindste bilister',
		},
		confetti: {
			title: 'Stjernekonfetti',
			description: 'Skyd farverig konfetti ud, når du samler stjerner og klarer en bane',
		},
		obstacles: {
			title: 'Forhindringer på banen',
			description: 'Tilføj kegler, halmballer og små bakker, man kan skubbe eller hoppe over',
		},
	},
	play: {
		levelBadge: 'Bane {level}',
		starsBadge: '{collected} / {target}',
		bestScore: 'Bedst: {score}',
		taglinePrimary: 'Fræs hen over de grønne bakker!',
		taglineSecondary: 'Hold pilene nede for at køre og hoppe efter stjerner!',
		startAction: 'Start',
		resumeAction: 'Fortsæt',
		reverseAria: 'Bak',
		forwardAria: 'Kør frem',
		hopAria: 'Hop',
		levelCompleteTitle: 'Bane {level} klaret!',
		levelCompleteSubtitle: 'Gør klar til næste bakkebane...',
		wellDonePlayer: 'Sejt kørt, {name}!',
		done: 'Færdig',
	},
}
