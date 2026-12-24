import type {StarRacerLocale} from './types'

export const STAR_RACER_ENGLISH_BRITISH: StarRacerLocale = {
	title: 'Star Racer',
	description: 'Drive over rolling green hills and collect shining golden stars.',
	vehiclePicker: {
		title: 'Choose a Vehicle',
		openAria: 'Choose a vehicle',
		closeAria: 'Close vehicle picker',
		names: {
			car: 'Speedy Car',
			tractor: 'Hill Tractor',
		},
	},
	settings: {
		optionsTitle: 'Star Racer Options',
		openOptionsAria: 'Star Racer options',
		closeOptionsAria: 'Close options',
		resetDefaults: 'Reset Defaults',
		hopControl: {
			title: 'Hop Arrow Pedal',
			description: 'Show the upward hop arrow on the left to leap for high stars',
		},
		gentleSpeed: {
			title: 'Gentle Cruise Speed',
			description: 'Slower driving speed and softer jumps for younger drivers',
		},
		confetti: {
			title: 'Starburst Confetti',
			description: 'Burst colourful confetti when collecting stars and finishing stages',
		},
		obstacles: {
			title: 'Track Obstacles',
			description: 'Add pushable cones, hay bales, and jumpable mounds along the hills',
		},
	},
	play: {
		levelBadge: 'Stage {level}',
		starsBadge: '{collected} / {target}',
		bestScore: 'Best: {score}',
		taglinePrimary: 'Zoom over the rolling hills!',
		taglineSecondary: 'Hold the arrow pedals to drive and hop for stars!',
		startAction: 'Start',
		resumeAction: 'Resume',
		reverseAria: 'Reverse',
		forwardAria: 'Drive forward',
		hopAria: 'Hop',
		levelCompleteTitle: 'Stage {level} Complete!',
		levelCompleteSubtitle: 'Get ready for the next hill track...',
		wellDonePlayer: 'Super driving, {name}!',
		done: 'Done',
	},
}
