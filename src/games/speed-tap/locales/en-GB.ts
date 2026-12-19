import type {SpeedTapLocale} from './types'

export const SPEED_TAP_ENGLISH_BRITISH: SpeedTapLocale = {
	title: 'Speed Tap',
	settings: {
		roundOptionsTitle: 'Speed Tap Options',
		openOptionsAria: 'Speed Tap options',
		closeOptionsAria: 'Close options',
		resetDefaults: 'Reset Defaults',
		duration: {
			title: 'Round Duration',
			description: 'Choose how long each round lasts',
		},
		countdown: {
			title: '3-2-1 Countdown',
			description: 'Brief get-ready countdown before the clock starts',
		},
		progress: {
			title: 'Countdown Ring',
			description: 'Animated progress ring around the tap circle',
		},
		tapTarget: {
			title: 'Screen-Wide Tap Zone',
			description: 'Count taps anywhere in the play area, not just the circle',
		},
		rhythmGraph: {
			title: 'Taps Per Second & Rhythm Graph',
			description: 'Show average speed, peak burst, and rhythm line',
		},
		scoringTiers: {
			title: 'Milestone Ranks',
			description: 'Show fun speed ranks on the results screen',
		},
		confetti: {
			title: 'Celebration Confetti',
			description: 'Burst colourful shapes on every tap and new record',
		},
	},
	ranks: {
		rocket: {
			title: 'Rocket Fingers',
			detail: 'Blazing fast tapping across the stars!',
		},
		sparkler: {
			title: 'Shooting Star',
			detail: 'Steady, speedy rhythm from start to finish.',
		},
		cloud: {
			title: 'Breezy Tapper',
			detail: 'Warming up nicely — ready for another round!',
		},
	},
	play: {
		bestScore: 'Best: {score}',
		done: 'Done',
		unlimitedOption: 'Unlimited',
		secondsSuffix: '{seconds}s',
		taglinePrimary: 'How many times can you tap?',
		taglineSecondary: 'Tap as fast as your fingers can fly!',
		defaultTargetLine: 'The star target is {target} — can you beat it?',
		startAction: 'Start',
		countdownPrompt: 'Get your fingers ready...',
		tapAction: 'TAP!',
		finishRound: 'Finish Round',
		screenWideHint: 'Tap anywhere on the screen!',
		newRecordBadge: 'New Record!',
		superFastBadge: 'Lightning Fingers!',
		tryAgainAction: 'Play Again',
		averageSpeedLabel: 'AVERAGE SPEED',
		peakBurstLabel: 'PEAK BURST',
		tapsPerSecondUnit: 'taps/s',
		sparklineAria: 'Tapping speed rhythm over {duration}',
		recordShatteredTitle: 'You SHATTERED the star target!',
		recordShatteredDetail: 'Supernova tapping speed!',
	},
}
