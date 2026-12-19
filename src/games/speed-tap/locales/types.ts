import type {GameLocaleEntry} from '@/types/locale'

export interface SpeedTapSettingCopy {
	title: string
	description: string
}

export interface SpeedTapRankCopy {
	title: string
	detail: string
}

export interface SpeedTapLocale extends GameLocaleEntry {
	title: string
	settings: {
		roundOptionsTitle: string
		openOptionsAria: string
		closeOptionsAria: string
		resetDefaults: string
		duration: SpeedTapSettingCopy
		countdown: SpeedTapSettingCopy
		progress: SpeedTapSettingCopy
		tapTarget: SpeedTapSettingCopy
		rhythmGraph: SpeedTapSettingCopy
		scoringTiers: SpeedTapSettingCopy
		confetti: SpeedTapSettingCopy
	}
	ranks: {
		rocket: SpeedTapRankCopy
		sparkler: SpeedTapRankCopy
		cloud: SpeedTapRankCopy
	}
	play: {
		bestScore: string
		done: string
		unlimitedOption: string
		secondsSuffix: string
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
	}
}
