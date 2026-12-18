import { useParentalSession } from './useParentalSession'

export type SynthesizedTonePreset = 'pop' | 'chime' | 'gentle-bounce' | 'celebrate'

const TONE_FREQUENCIES: Record<SynthesizedTonePreset, Array<number>> = {
	pop: Array.of(520, 680),
	chime: Array.of(587.33, 880),
	'gentle-bounce': Array.of(320, 440),
	celebrate: Array.of(523.25, 659.25, 783.99, 1046.5),
}

const TONE_STEP_SECONDS = 0.09
const TONE_GAIN_PEAK = 0.18

let sharedAudioContext: AudioContext | null = null
const decodedBuffers = new Map<string, AudioBuffer>()

function obtainAudioContext(): AudioContext | null {
	if (typeof window === 'undefined') {
		return null
	}
	if (!sharedAudioContext) {
		const AudioContextConstructor =
			window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
		if (AudioContextConstructor) {
			sharedAudioContext = new AudioContextConstructor()
		}
	}
	return sharedAudioContext
}

export function useSoundEffects() {
	const { settings } = useParentalSession()

	/**
	 * Unlocks iOS Safari AudioContext on the child's first pointer interaction.
	 */
	async function unlockAudioEngine(): Promise<void> {
		const context = obtainAudioContext()
		if (context && context.state === 'suspended') {
			try {
				await context.resume()
			} catch {
				// Will retry on next user gesture
			}
		}
	}

	async function preloadAudioBuffer(soundKey: string, relativeUrl: string): Promise<void> {
		const context = obtainAudioContext()
		if (!context || decodedBuffers.has(soundKey)) {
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

	function playBufferedSound(soundKey: string): void {
		if (settings.isMuted) {
			return
		}
		const context = obtainAudioContext()
		const buffer = decodedBuffers.get(soundKey)
		if (!context || !buffer) {
			return
		}
		void unlockAudioEngine()
		const source = context.createBufferSource()
		source.buffer = buffer
		source.connect(context.destination)
		source.start(0)
	}

	function playSynthesizedTone(preset: SynthesizedTonePreset): void {
		if (settings.isMuted) {
			return
		}
		const context = obtainAudioContext()
		if (!context) {
			return
		}
		void unlockAudioEngine()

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

	return {
		unlockAudioEngine,
		preloadAudioBuffer,
		playBufferedSound,
		playSynthesizedTone,
	}
}
