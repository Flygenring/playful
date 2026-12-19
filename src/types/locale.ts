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

	games: {
		speedTap: string
		speedTapContent: {
			bestScore: string
			roundOptionsTitle: string
			openOptionsAria: string
			closeOptionsAria: string
			resetDefaults: string
			done: string
			durationTitle: string
			durationDescription: string
			unlimitedOption: string
			secondsSuffix: string
			countdownTitle: string
			countdownDescription: string
			progressRingTitle: string
			progressRingDescription: string
			screenWideTitle: string
			screenWideDescription: string
			rhythmGraphTitle: string
			rhythmGraphDescription: string
			scoringTiersTitle: string
			scoringTiersDescription: string
			confettiTitle: string
			confettiDescription: string
			taglinePrimary: string
			taglineSecondary: string
			defaultTargetLine: string
			startAction: string
			countdownPrompt: string
			tapAction: string
			finishRound: string
			screenWideHint: string
			newRecordBadge: string
			superFastBadge: string
			tryAgainAction: string
			averageSpeedLabel: string
			peakBurstLabel: string
			tapsPerSecondUnit: string
			sparklineAria: string
			recordShatteredTitle: string
			recordShatteredDetail: string
			ranks: {
				rocket: {title: string; detail: string}
				sparkler: {title: string; detail: string}
				cloud: {title: string; detail: string}
			}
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
			challenge: {
				prompt: string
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
				title: string
				on: string
				muted: string
			},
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
