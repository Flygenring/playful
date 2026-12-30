import type {GameLocaleEntry} from '@/type/locale'
import type {AbcSnakeMode} from '../types'

export interface AbcSnakeSettingCopy {
	title: string
	description: string
}

export interface AbcSnakeLocale extends GameLocaleEntry {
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
			options: Record<AbcSnakeMode, string>
		}
		gentleSpeed: AbcSnakeSettingCopy
		confetti: AbcSnakeSettingCopy
		highlightNext: AbcSnakeSettingCopy
		spawnBehindSnake: AbcSnakeSettingCopy
	}
	play: {
		nextBadge: string
		progressBadge: string
		scoreBadge: string
		bestScore: string
		lettersTaglinePrimary: string
		lettersTaglineSecondary: string
		numbersTaglinePrimary: string
		numbersTaglineSecondary: string
		freePlayTaglinePrimary: string
		freePlayTaglineSecondary: string
		startAction: string
		resumeAction: string
		turnLeftAria: string
		turnRightAria: string
		sequenceCompleteTitle: string
		sequenceCompleteSubtitle: string
		wellDonePlayer: string
		done: string
	}
}
