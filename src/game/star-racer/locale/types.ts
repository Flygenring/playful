import type {GameLocaleEntry} from '@/type/locale'
import type {RacerVehicleType} from '../types'

export interface StarRacerSettingCopy {
	title: string
	description: string
}

export interface StarRacerLocale extends GameLocaleEntry {
	title: string
	description: string
	vehiclePicker: {
		title: string
		openAria: string
		closeAria: string
		names: Record<RacerVehicleType, string>
	}
	settings: {
		optionsTitle: string
		openOptionsAria: string
		closeOptionsAria: string
		resetDefaults: string
		hopControl: StarRacerSettingCopy
		gentleSpeed: StarRacerSettingCopy
		confetti: StarRacerSettingCopy
		obstacles: StarRacerSettingCopy
	}
	play: {
		levelBadge: string
		starsBadge: string
		bestScore: string
		taglinePrimary: string
		taglineSecondary: string
		startAction: string
		resumeAction: string
		reverseAria: string
		forwardAria: string
		hopAria: string
		levelCompleteTitle: string
		levelCompleteSubtitle: string
		wellDonePlayer: string
		done: string
	}
}
