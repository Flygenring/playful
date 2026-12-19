export type SupportedLocale = 'en-GB' | 'da-DK'

export interface GameLocaleEntry {
	title: string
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
			}
			selectGame: string
			pageIndicator: string
			placeholderTitle: string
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
			parentOverride: string
		}
		settings: {
			title: string
			language: {
				title: string
				options: Record<SupportedLocale, string>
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
			sessionLimit: {
				title: string
				unlimitedOption: string
				minutesSuffix: string
			}
			cooldown: {
				duration: string
			}
			resetSession: string
			close: string
		}
	}
}
