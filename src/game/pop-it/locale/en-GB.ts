import type {PopItLocale} from './types'

export const POP_IT_ENGLISH_BRITISH: PopItLocale = {
	title: 'Pop It',
	description: 'Pop floating balloons filled with confetti or glide across shimmering soap bubbles.',
	settings: {
		optionsTitle: 'Pop It Options',
		openOptionsAria: 'Pop It options',
		closeOptionsAria: 'Close options',
		resetDefaults: 'Reset Defaults',
		gameMode: {
			title: 'Pop Mode',
			description: 'Tap colourful balloons or swipe across shimmering soap bubbles',
			options: {
				balloons: 'Balloons',
				bubbles: 'Soap Bubbles',
			},
		},
		confetti: {
			title: 'Balloon Confetti',
			description: 'Burst colourful geometric confetti whenever a target pops',
		},
		gentleSpeed: {
			title: 'Gentle Float Speed',
			description: 'Balloons and bubbles rise more slowly for younger players',
		},
	},
	play: {
		levelBadge: 'Level {level}',
		progressBadge: '{popped} / {target}',
		scoreBadge: 'Score: {score}',
		bestScore: 'Best: {score}',
		balloonsTaglinePrimary: 'Pop the floating balloons!',
		balloonsTaglineSecondary: 'Switch to Soap Bubbles in options to swipe and pop!',
		bubblesTaglinePrimary: 'Swipe across the shimmering soap bubbles!',
		bubblesTaglineSecondary: 'Switch to Balloons in options to tap and pop!',
		startAction: 'Start',
		resumeAction: 'Resume',
		levelCompleteTitle: 'Level {level} Complete!',
		levelCompleteSubtitle: 'Get ready for the next batch...',
		wellDonePlayer: 'Brilliant popping, {name}!',
		done: 'Done',
	},
}
