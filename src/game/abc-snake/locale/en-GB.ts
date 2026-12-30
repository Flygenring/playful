import type {AbcSnakeLocale} from './types'

export const ABC_SNAKE_ENGLISH_BRITISH: AbcSnakeLocale = {
	title: 'ABC Snake',
	description: 'Guide the spotted green snake to chomp letters and numbers in order.',
	settings: {
		optionsTitle: 'ABC Snake Options',
		openOptionsAria: 'ABC Snake options',
		closeOptionsAria: 'Close options',
		resetDefaults: 'Reset Defaults',
		gameMode: {
			title: 'Sequence Mode',
			description: 'Chomp the alphabet A–Z, count 1–30, or eat any block in Free Play',
			options: {
				letters: 'Letters A–Z',
				numbers: 'Numbers 1–30',
				'free-play': 'Free Play',
			},
		},
		gentleSpeed: {
			title: 'Gentle Slither Speed',
			description: 'Slower movement and wider turns for younger players',
		},
		confetti: {
			title: 'Chomp Confetti',
			description: 'Burst colourful shapes whenever the snake chomps a block',
		},
		highlightNext: {
			title: 'Highlight Next Target',
			description: 'Show a glowing ring around the next block in sequence',
		},
		spawnBehindSnake: {
			title: 'Tail-Drop Spawning',
			description: 'Drop new blocks behind the snake with playful sounds instead of random spots',
		},
	},
	play: {
		nextBadge: 'Next: {symbol}',
		progressBadge: '{collected} / {total}',
		scoreBadge: 'Score: {score}',
		bestScore: 'Best: {score}',
		lettersTaglinePrimary: 'Guide the hungry snake from A to Z!',
		lettersTaglineSecondary: 'Touch or drag anywhere to steer toward the glowing letter!',
		numbersTaglinePrimary: 'Count from 1 to 30 with the spotted snake!',
		numbersTaglineSecondary: 'Touch or drag anywhere to steer toward the next number!',
		freePlayTaglinePrimary: 'Slither around and chomp any block you like!',
		freePlayTaglineSecondary: 'Touch or drag anywhere on the meadow to steer!',
		startAction: 'Start',
		resumeAction: 'Resume',
		turnLeftAria: 'Turn left',
		turnRightAria: 'Turn right',
		sequenceCompleteTitle: 'Sequence Complete!',
		sequenceCompleteSubtitle: 'Get ready for another round...',
		wellDonePlayer: 'Super steering, {name}!',
		done: 'Done',
	},
}
