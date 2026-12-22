export type RoundPhase = 'start' | 'countdown' | 'playing' | 'finished'

export interface SpeedTapPreferences {
	durationSeconds: number
	showCountdown: boolean
	showProgress: boolean
	allowScreenWideTap: boolean
	showRanks: boolean
	showConfetti: boolean
}

export interface SpeedTapPalette {
	backdropTop: string
	backdropBottom: string
	accentPrimary: string
	accentBorder: string
	targetSurface: string
	targetText: string
	badgeSurface: string
	badgeText: string
	cardOverlay: string
}

export interface MilestoneRank {
	title: string
	detail: string
}
