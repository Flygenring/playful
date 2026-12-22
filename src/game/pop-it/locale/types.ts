import type {GameLocaleEntry} from '@/type/locale'

export interface PopItSettingCopy {
	title: string
	description: string
}

export interface PopItLocale extends GameLocaleEntry {
	title: string
	description: string
	settings: {
		optionsTitle: string
		openOptionsAria: string
		closeOptionsAria: string
		resetDefaults: string
		gameMode: {
			title: string
			description: string
			options: {
				balloons: string
				bubbles: string
			}
		}
		confetti: PopItSettingCopy
		gentleSpeed: PopItSettingCopy
	}
	play: {
		levelBadge: string
		progressBadge: string
		scoreBadge: string
		bestScore: string
		balloonsTaglinePrimary: string
		balloonsTaglineSecondary: string
		bubblesTaglinePrimary: string
		bubblesTaglineSecondary: string
		startAction: string
		resumeAction: string
		levelCompleteTitle: string
		levelCompleteSubtitle: string
		wellDonePlayer: string
		done: string
	}
}
