import type {PopItLocale} from './types'

export const POP_IT_ENGLISH_BRITISH: PopItLocale = {
	title: 'Pop It',
	description: 'Pop floating balloons filled with confetti and glide across shimmering soap bubbles.',
	settings: {
		optionsTitle: 'Pop It Options',
		openOptionsAria: 'Pop It options',
		closeOptionsAria: 'Close options',
		resetDefaults: 'Reset Defaults',
		bubbles: {
			title: 'Soap Bubbles',
			description: 'Include floating soap bubbles that pop when you swipe across them',
		},
		confetti: {
			title: 'Balloon Confetti',
			description: 'Burst colourful geometric confetti whenever a balloon pops',
		},
		gentleSpeed: {
			title: 'Gentle Float Speed',
			description: 'Balloons rise more slowly for younger players',
		},
	},
	play: {
		levelBadge: 'Level {level}',
		progressBadge: '{popped} / {target}',
		scoreBadge: 'Score: {score}',
		bestScore: 'Best: {score}',
		taglinePrimary: 'Pop the floating balloons!',
		taglineSecondary: 'Swipe through soap bubbles for extra pops!',
		startAction: 'Start',
		levelCompleteTitle: 'Level {level} Complete!',
		levelCompleteSubtitle: 'Get ready for the next batch of balloons...',
		wellDonePlayer: 'Brilliant popping, {name}!',
		done: 'Done',
	},
}
