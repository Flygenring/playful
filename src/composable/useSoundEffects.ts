import {useParentalSession} from './useParentalSession'
import type {SynthesizedTonePreset} from '@/type/audio'

const TONE_FREQUENCIES: Record<SynthesizedTonePreset, Array<number>> = {
	pop: Array.of(520, 680),
	chime: Array.of(587.33, 880),
	'gentle-bounce': Array.of(320, 440),
	celebrate: Array.of(523.25, 659.25, 783.99, 1046.5),
}

const TONE_STEP_SECONDS = 0.09
const TONE_GAIN_PEAK = 0.18
const RISING_POP_BASE_HERTZ = 260
const RISING_POP_STEP_HERTZ = 5.5
const RISING_POP_COMBO_CAP = 100
const RISING_POP_PITCH_MULTIPLIER = 1.45
const RISING_POP_GAIN = 0.14
const RISING_POP_DURATION_SECONDS = 0.065
const COUNTDOWN_READY_HERTZ = 440
const COUNTDOWN_GO_HERTZ = 880
const COUNTDOWN_GAIN = 0.18


let sharedAudioContext: AudioContext | null = null
const decodedBuffers = new Map<string, AudioBuffer>()

function obtainAudioContext(): AudioContext | null {
	if(typeof window === 'undefined') {
		return null
	}
	if(!sharedAudioContext) {
		const AudioContextConstructor =
			window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext
		if(AudioContextConstructor) {
			sharedAudioContext = new AudioContextConstructor()
		}
	}
	return sharedAudioContext
}

export function useSoundEffects() {
	const {settings} = useParentalSession()

	/**
	 * Unlocks iOS Safari AudioContext on the child's first pointer interaction.
	 */
	async function unlockAudioEngine(): Promise<void> {
		const context = obtainAudioContext()
		if(context && context.state === 'suspended') {
			try {
				await context.resume()
			} catch {
				// Will retry on next user gesture
			}
		}
	}

	async function preloadAudioBuffer(soundKey: string, relativeUrl: string): Promise<void> {
		const context = obtainAudioContext()
		if(!context || decodedBuffers.has(soundKey)) {
			return
		}
		try {
			const response = await fetch(relativeUrl)
			const arrayBuffer = await response.arrayBuffer()
			const audioBuffer = await context.decodeAudioData(arrayBuffer)
			decodedBuffers.set(soundKey, audioBuffer)
		} catch {
			// Gracefully skip missing or offline-uncached optional audio files
		}
	}


	function resolvePlayableAudioContext(): AudioContext | null {
		if(settings.isMuted) {
			return null
		}
		const context = obtainAudioContext()
		if(!context) {
			return null
		}
		void unlockAudioEngine()
		return context
	}

	async function playAudioUrl(relativeUrl: string): Promise<void> {
		if(settings.isMuted) {
			return
		}
		await preloadAudioBuffer(relativeUrl, relativeUrl)
		playBufferedSound(relativeUrl)
	}

	function playBufferedSound(soundKey: string): void {
		const context = resolvePlayableAudioContext()
		const buffer = decodedBuffers.get(soundKey)
		if(!context || !buffer) {
			return
		}
		const source = context.createBufferSource()
		source.buffer = buffer
		source.connect(context.destination)
		source.start(0)
	}

	function playSynthesizedTone(preset: SynthesizedTonePreset): void {
		const context = resolvePlayableAudioContext()
		if(!context) {
			return
		}

		const frequencies = TONE_FREQUENCIES[preset]
		const startTime = context.currentTime

		frequencies.forEach((frequency, index) => {
			const oscillator = context.createOscillator()
			const gainNode = context.createGain()
			const noteStart = startTime + index * TONE_STEP_SECONDS
			const noteEnd = noteStart + TONE_STEP_SECONDS * 1.4

			oscillator.type = 'sine'
			oscillator.frequency.setValueAtTime(frequency, noteStart)

			gainNode.gain.setValueAtTime(0.001, noteStart)
			gainNode.gain.exponentialRampToValueAtTime(TONE_GAIN_PEAK, noteStart + 0.015)
			gainNode.gain.exponentialRampToValueAtTime(0.001, noteEnd)

			oscillator.connect(gainNode)
			gainNode.connect(context.destination)

			oscillator.start(noteStart)
			oscillator.stop(noteEnd)
		})
	}

	function playRisingPop(comboCount: number): void {
		const context = resolvePlayableAudioContext()
		if(!context) {
			return
		}

		const now = context.currentTime
		const clampedCombo = Math.min(Math.max(0, comboCount), RISING_POP_COMBO_CAP)
		const baseFrequency = RISING_POP_BASE_HERTZ + clampedCombo * RISING_POP_STEP_HERTZ
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		oscillator.type = 'sine'
		oscillator.frequency.setValueAtTime(baseFrequency, now)
		oscillator.frequency.exponentialRampToValueAtTime(baseFrequency * RISING_POP_PITCH_MULTIPLIER, now + 0.055)

		gainNode.gain.setValueAtTime(RISING_POP_GAIN, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)
		oscillator.start(now)
		oscillator.stop(now + RISING_POP_DURATION_SECONDS)
	}

	function playCountdownTone(isGo: boolean): void {
		const context = resolvePlayableAudioContext()
		if(!context) {
			return
		}

		const now = context.currentTime
		const duration = isGo ? 0.25 : 0.12
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		oscillator.type = 'triangle'
		oscillator.frequency.setValueAtTime(isGo ? COUNTDOWN_GO_HERTZ : COUNTDOWN_READY_HERTZ, now)

		gainNode.gain.setValueAtTime(COUNTDOWN_GAIN, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration)

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)
		oscillator.start(now)
		oscillator.stop(now + duration + 0.01)
	}


	return {
		unlockAudioEngine,
		preloadAudioBuffer,
		playAudioUrl,
		playBufferedSound,
		playSynthesizedTone,
		playRisingPop,
		playCountdownTone,
	}
}
