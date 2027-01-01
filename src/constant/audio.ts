import type {SynthesizedTonePreset} from '@/type/audio'

export const TONE_FREQUENCIES: Record<SynthesizedTonePreset, ReadonlyArray<number>> = {
	pop: Array.of(520, 680),
	chime: Array.of(587.33, 880),
	'gentle-bounce': Array.of(320, 440),
	celebrate: Array.of(523.25, 659.25, 783.99, 1046.5),
}

export const TONE_STEP_SECONDS = 0.09
export const TONE_GAIN_PEAK = 0.18

export const RISING_POP_BASE_HERTZ = 260
export const RISING_POP_STEP_HERTZ = 5.5
export const RISING_POP_COMBO_CAP = 100
export const RISING_POP_PITCH_MULTIPLIER = 1.45
export const RISING_POP_GAIN = 0.14
export const RISING_POP_DURATION_SECONDS = 0.065

export const COUNTDOWN_READY_HERTZ = 440
export const COUNTDOWN_GO_HERTZ = 880
export const COUNTDOWN_GAIN = 0.18

export const FULL_STANDARD_GAIN = 1
export const DUCKED_STANDARD_GAIN = 0.22
export const DUCK_ATTACK_SECONDS = 0.045
export const DUCK_RELEASE_SECONDS = 0.12

export const DEFAULT_AUDIO_DURATION_SECONDS = 0.65
export const EXCLUSIVE_TAIL_PADDING_SECONDS = 0.08
