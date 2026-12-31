export type SupportedLocale = 'en-GB' | 'da-DK'
import type {BackdropThemePreference} from './graphics'

export interface GameLocaleEntry {
	title: string
	description: string
}

export type GameLocaleBundle<Entry extends GameLocaleEntry> = Record<SupportedLocale, Entry>

export interface LocaleDictionary {
	appTitle: string
	views: {
		lobby: {
			aria: {
				settingsButton: string
				previousPage: string
				nextPage: string
				helpTrigger: string
			}
			selectGame: string
			welcomePlayer: string
			pageIndicator: string
			placeholderTitle: string
		}
		help: {
			title: string
			languageAria: string
			tabs: {
				about: string
				help: string
				games: string
				technical: string
			}
			howToUse: {
				heading: string
				items: ReadonlyArray<string>
			}
			features: {
				heading: string
				items: ReadonlyArray<string>
			}
			games: {
				heading: string
				summary: string
				lobbyToggleAria: string
			}
			install: {
				title: string
				summary: string
				platforms: Array<{
					name: string
					steps: string
				}>
			}
			technical: {
				versionHeading: string
				versionLabel: string
				currentVersionLabel: string
				availableVersionLabel: string
				upToDateLabel: string
				updateDownloadingLabel: string
				updateProgressFiles: string
				updateReadyLabel: string
				updateErrorLabel: string
				checkUpdatesAction: string
				downloadUpdateAction: string
				applyUpdateAction: string
				showCacheDetailsAction: string
				hideCacheDetailsAction: string
				downloadingFilesHeading: string
				currentFileLabel: string
				cachedBucketsHeading: string
				cacheEmptyLabel: string
				deleteBucketAction: string
				removeCachedFileAria: string
				offlineHeading: string
				offlineReady: string
				offlineChecking: string
				offlineUnavailable: string
				linksHeading: string
				linksLockedHint: string
				unlockLinksAction: string
				links: {
					deployedApp: string
					repository: string
					issues: string
					newGameGuide: string
					translationGuide: string
				}
				resetHeading: string
				resetLockedHint: string
				unlockResetAction: string
				resetScoresAction: string
				resetSettingsAction: string
				resetAllAction: string
				resetDoneLabel: string
				storageHeading: string
				viewStorageAction: string
				hideStorageAction: string
				storageEmpty: string
			}
			close: string
		}
		game: {
			aria: {
				exit: string
			}
			missing: string
		}
	}
	user: {
		session: Record<string, never>
		settings: {
			title: string
		}
	}
	parental: {
		gate: {
			title: string
			challenge: {
				prompt: string
				instruction: string
				incorrectAnswer: string
			}
			submit: string
			cancel: string
		}
		session: {
			play: {
				remaining: string
			}
			cooldown: {
				title: string
				message: string
				remaining: string
			}
			night: {
				title: string
				message: string
				opensAt: string
				parentOverride: string
			}
			parentOverride: string
		}
		settings: {
			title: string
			playerName: {
				title: string
				description: string
				placeholder: string
				titleCaseSuggestion: string
			}
			language: {
				title: string
				options: Record<SupportedLocale, string>
			}
			backdropTheme: {
				title: string
				options: Record<BackdropThemePreference, string>
			}
			nightRestriction: {
				title: string
				description: string
				startLabel: string
				endLabel: string
			}
			requireOverride: string
			soundEffects: {
				title: string
				on: string
				muted: string
			}
			reducedMotion: {
				title: string
				description: string
			}
			autoUpdate: {
				title: string
				description: string
			}
			sessionLimit: {
				title: string
				unlimitedOption: string
				minutesSuffix: string
			}
			cooldown: {
				duration: string
			}
			resetScores: string
			scoresResetConfirmation: string
			resetSession: string
			close: string
		}
	}
}
