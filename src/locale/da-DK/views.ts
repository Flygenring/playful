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
	help: {
		title: 'Om Playful',
		languageAria: 'Forhåndsvis sprog',
		tabs: {
			about: 'Om',
			help: 'Hjælp',
			games: 'Spil',
			technical: 'Teknisk',
		},
		howToUse: {
			heading: 'Sådan bruges Playful',
			items: Array.of(
				'Tryk på et hvilket som helst spilkort på forsiden for at gå i gang med det samme.',
				'Stryg op eller ned — eller brug de gule pile — når der er flere end seks spil.',
				'Tryk én gang på det grå tandhjul for at slå lydeffekter eller rolige animationer til og fra.',
				'Brug fanen Spil i denne guide til at vælge, hvilke spil der vises på forsiden.',
				'Hold det grå tandhjul inde i 5 sekunder, og løs regnestykket for at åbne Voksenindstillinger med spillernavn, sprog, tidsgrænser og pauselængde.',
			),
		},
		features: {
			heading: 'Funktioner',
			items: Array.of(
				'Virker helt offline uden reklamer, eksterne links eller sporing.',
				'Berøringsvenlig styring bygget til både tablets og telefoner.',
				'Sætter automatisk spilletid på pause, når skærmen låses eller appen skiftes.',
				'Valgfri hilsen med spillernavn, tilpasset spiloversigt og lokal lagring af rekorder.',
			),
		},
		install: {
			title: 'Føj til hjemmeskærm',
			summary: 'Installer appen på din tablet eller telefon for fuld skærm og offline-spil.',
			platforms: Array.of(
				{
					name: 'iPad og iPhone (Chrome & Safari)',
					steps: 'Tryk på Del-ikonet i browserbjælken, og vælg Føj til hjemmeskærm.',
				},
				{
					name: 'Android (Brave & Chrome)',
					steps: 'Tryk på browsermenuen (⋮), og vælg Føj til startskærm eller Installer app.',
				},
			),
		},
		games: {
			heading: 'Spil i appen',
			summary: 'Vælg hvilke spil der vises på forsiden.',
			lobbyToggleAria: 'Vis {title} på forsiden',
		},
		technical: {
			versionHeading: 'Version og offline-status',
			versionLabel: 'Version {version}',
			currentVersionLabel: 'Installeret: v{version}',
			availableVersionLabel: 'Tilgængelig: v{version}',
			upToDateLabel: 'Opdateret',
			updateDownloadingLabel: 'Henter opdatering… {percent}%',
			updateProgressFiles: '{loaded} af {total} filer gemt',
			updateReadyLabel: 'Opdatering klar til installation',
			updateErrorLabel: 'Kunne ikke søge efter opdateringer',
			checkUpdatesAction: 'Søg efter opdateringer',
			applyUpdateAction: 'Genstart og opdater',
			offlineHeading: 'Offline-cache (Service Worker)',
			offlineReady: 'Klar til offline-spil',
			offlineChecking: 'Tjekker offline-cache…',
			offlineUnavailable: 'Ikke aktiv (kun online)',
			linksHeading: 'Projekt og vejledninger',
			linksLockedHint: 'Løs voksentjekket for at åbne eksterne GitHub-links.',
			unlockLinksAction: 'Lås links op',
			links: {
				deployedApp: 'Live webapp',
				repository: 'GitHub-kodebase',
				issues: 'Meld fejl eller idé',
				newGameGuide: 'Guide: Nyt minispil',
				translationGuide: 'Guide: Ny oversættelse',
			},
			resetHeading: 'Nulstil lokale data',
			resetScoresAction: 'Nulstil rekorder',
			resetSettingsAction: 'Nulstil indstillinger',
			resetAllAction: 'Nulstil alt',
			resetDoneLabel: 'Nulstillet',
			storageHeading: 'Gemte data på enheden',
			viewStorageAction: 'Vis gemte data ({count})',
			hideStorageAction: 'Skjul gemte data',
			storageEmpty: 'Ingen gemte data på denne enhed endnu.',
		},
		close: 'Færdig',
	},
	game: {
		aria: {
			exit: 'Tilbage til spil',
		},
		missing: 'Dette eventyr er ikke klar endnu.',
	},
}
