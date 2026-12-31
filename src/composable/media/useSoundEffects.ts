import {useParentalSession} from '../session/useParentalSession'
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

const FULL_STANDARD_GAIN = 1
const DUCKED_STANDARD_GAIN = 0.22
const DUCK_ATTACK_SECONDS = 0.045
const DUCK_RELEASE_SECONDS = 0.12

interface QueuedExclusiveClip {
	readonly soundKey: string
	readonly resolveStarted: (didPlay: boolean) => void
}

let sharedAudioContext: AudioContext | null = null
let standardEffectsBusGain: GainNode | null = null
const decodedBuffers = new Map<string, AudioBuffer>()
let isExclusiveClipPlaying = false
let exclusiveFallbackTimer: ReturnType<typeof setTimeout> | null = null
const exclusiveAudioQueue = new Array<QueuedExclusiveClip>()

function obtainAudioContext(): AudioContext | null {
	if(typeof window === 'undefined') {
		return null
	}
	if(!sharedAudioContext) {
		const AudioContextConstructor =
			window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext
		if(AudioContextConstructor) {
			sharedAudioContext = new AudioContextConstructor()
			standardEffectsBusGain = null
		}
	}
	return sharedAudioContext
}

function obtainStandardEffectsBus(context: AudioContext): AudioNode {
	if(!standardEffectsBusGain) {
		const busGain = context.createGain()
		busGain.gain.setValueAtTime(
			isExclusiveClipPlaying ? DUCKED_STANDARD_GAIN : FULL_STANDARD_GAIN,
			context.currentTime,
		)
		busGain.connect(context.destination)
		standardEffectsBusGain = busGain
	}
	return standardEffectsBusGain
}

function updateStandardEffectsDucking(context: AudioContext | null, shouldDuck: boolean): void {
	if(!context || !standardEffectsBusGain) {
		return
	}
	const targetGain = shouldDuck ? DUCKED_STANDARD_GAIN : FULL_STANDARD_GAIN
	const rampDuration = shouldDuck ? DUCK_ATTACK_SECONDS : DUCK_RELEASE_SECONDS
	const now = context.currentTime
	standardEffectsBusGain.gain.cancelScheduledValues?.(now)
	standardEffectsBusGain.gain.setValueAtTime(standardEffectsBusGain.gain.value, now)
	standardEffectsBusGain.gain.linearRampToValueAtTime(targetGain, now + rampDuration)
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

	function decodeBase64DataUrl(dataUrl: string): ArrayBuffer | null {
		const commaIndex = dataUrl.indexOf(',')
		if(commaIndex === -1) {
			return null
		}
		const base64Payload = dataUrl.slice(commaIndex + 1)
		const binaryString = window.atob(base64Payload)
		const bytes = new Uint8Array(binaryString.length)
		for(let index = 0; index < binaryString.length; index += 1) {
			bytes[index] = binaryString.charCodeAt(index)
		}
		return bytes.buffer
	}

	async function preloadAudioBuffer(soundKey: string, relativeUrl: string): Promise<void> {
		const context = obtainAudioContext()
		if(!context || decodedBuffers.has(soundKey)) {
			return
		}
		try {
			const arrayBuffer = relativeUrl.startsWith('data:')
				? decodeBase64DataUrl(relativeUrl)
				: await (await fetch(relativeUrl)).arrayBuffer()
			if(!arrayBuffer) {
				return
			}
			const audioBuffer = await context.decodeAudioData(arrayBuffer)
			decodedBuffers.set(soundKey, audioBuffer)
		} catch {
			// Gracefully skip missing or offline-uncached optional audio files
		}
	}

	function resolveAudioDurationSeconds(soundKey: string, fallbackSeconds = 0.65): number {
		const buffer = decodedBuffers.get(soundKey)
		if(!buffer || typeof buffer.duration !== 'number' || buffer.duration <= 0) {
			return fallbackSeconds
		}
		return buffer.duration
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

	function finishExclusiveClipAndDrainQueue(): void {
		if(exclusiveFallbackTimer !== null) {
			clearTimeout(exclusiveFallbackTimer)
			exclusiveFallbackTimer = null
		}
		isExclusiveClipPlaying = false

		if(settings.isMuted) {
			while(exclusiveAudioQueue.length > 0) {
				exclusiveAudioQueue.shift()?.resolveStarted(false)
			}
			updateStandardEffectsDucking(obtainAudioContext(), false)
			return
		}

		const nextItem = exclusiveAudioQueue.shift()
		if(nextItem) {
			const started = startExclusiveBufferNow(nextItem.soundKey)
			nextItem.resolveStarted(started)
			if(!started) {
				finishExclusiveClipAndDrainQueue()
			}
			return
		}

		updateStandardEffectsDucking(obtainAudioContext(), false)
	}

	function startExclusiveBufferNow(soundKey: string): boolean {
		const context = resolvePlayableAudioContext()
		const buffer = decodedBuffers.get(soundKey)
		if(!context || !buffer) {
			return false
		}

		isExclusiveClipPlaying = true
		obtainStandardEffectsBus(context)
		updateStandardEffectsDucking(context, true)

		const source = context.createBufferSource()
		source.buffer = buffer
		source.connect(context.destination)

		let hasFinished = false
		const onClipComplete = () => {
			if(hasFinished) {
				return
			}
			hasFinished = true
			finishExclusiveClipAndDrainQueue()
		}

		const bufferDurationSeconds =
			typeof buffer.duration === 'number' && buffer.duration > 0 ? buffer.duration : 0.65
		exclusiveFallbackTimer = setTimeout(
			onClipComplete,
			Math.ceil((bufferDurationSeconds + 0.08) * 1000),
		)
		source.onended = onClipComplete
		source.start(0)
		return true
	}

	async function playAudioUrl(
		relativeUrl: string,
		options?: {readonly exclusive?: boolean},
	): Promise<boolean> {
		if(settings.isMuted) {
			return false
		}
		await preloadAudioBuffer(relativeUrl, relativeUrl)
		if(options?.exclusive) {
			if(isExclusiveClipPlaying) {
				return new Promise<boolean>((resolve) => {
					exclusiveAudioQueue.push({
						soundKey: relativeUrl,
						resolveStarted: resolve,
					})
				})
			}
			return startExclusiveBufferNow(relativeUrl)
		}
		return playBufferedSound(relativeUrl)
	}

	function playBufferedSound(
		soundKey: string,
		options?: {readonly exclusive?: boolean},
	): boolean {
		if(options?.exclusive) {
			if(isExclusiveClipPlaying) {
				exclusiveAudioQueue.push({
					soundKey,
					resolveStarted: () => undefined,
				})
				return true
			}
			return startExclusiveBufferNow(soundKey)
		}

		const context = resolvePlayableAudioContext()
		const buffer = decodedBuffers.get(soundKey)
		if(!context || !buffer) {
			return false
		}
		const source = context.createBufferSource()
		source.buffer = buffer
		source.connect(obtainStandardEffectsBus(context))
		source.start(0)
		return true
	}

	function playSynthesizedTone(preset: SynthesizedTonePreset): void {
		const context = resolvePlayableAudioContext()
		if(!context) {
			return
		}

		const frequencies = TONE_FREQUENCIES[preset]
		const startTime = context.currentTime
		const destinationBus = obtainStandardEffectsBus(context)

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
			gainNode.connect(destinationBus)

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
		gainNode.connect(obtainStandardEffectsBus(context))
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
		gainNode.connect(obtainStandardEffectsBus(context))
		oscillator.start(now)
		oscillator.stop(now + duration + 0.01)
	}

	return {
		unlockAudioEngine,
		preloadAudioBuffer,
		resolveAudioDurationSeconds,
		playAudioUrl,
		playBufferedSound,
		playSynthesizedTone,
		playRisingPop,
		playCountdownTone,
	}
}
