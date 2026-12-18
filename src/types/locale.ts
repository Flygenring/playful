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
		}
		game: {
			aria: {
				exit: string
			}
			exit: string
		}
	}

	user: {
		session: {}
		settings: {
			title: string
		}
	}
	parental: {
		gate: {
			title: string
			arithmetic: {
				label: string
				instruction: string
				incorrectAnswer: string
			}
			submit: string
			cancel: string
		},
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
			requireOverride: string
			soundEffects: {
				label: string
				on: string
				muted: string
			},
			reducedMotion: {
				label: string
				description: string
			}
			sessionLimit: {
				label: string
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
