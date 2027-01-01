import {
	COUNTDOWN_GAIN,
	COUNTDOWN_GO_HERTZ,
	COUNTDOWN_READY_HERTZ,
	DEFAULT_AUDIO_DURATION_SECONDS,
	RISING_POP_BASE_HERTZ,
	RISING_POP_COMBO_CAP,
	RISING_POP_DURATION_SECONDS,
	RISING_POP_GAIN,
	RISING_POP_PITCH_MULTIPLIER,
	RISING_POP_STEP_HERTZ,
	TONE_FREQUENCIES,
	TONE_GAIN_PEAK,
	TONE_STEP_SECONDS,
} from '@/constant/audio'
import type {PlayAudioOptions, SynthesizedTonePreset} from '@/type/audio'
import {
	enqueueExclusivePlayback,
	obtainStandardEffectsBus,
	resetAudioEffectsBus,
} from './audioQueue'

let sharedAudioContext: AudioContext | null = null
const decodedBuffers = new Map<string, AudioBuffer>()
const pendingLoads = new Map<string, Promise<AudioBuffer | null>>()

function obtainAudioContext(): AudioContext | null {
	if(typeof window === 'undefined') {
		return null
	}
	if(!sharedAudioContext) {
		const AudioContextConstructor =
			window.AudioContext ||
			(window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext
		if(AudioContextConstructor) {
			sharedAudioContext = new AudioContextConstructor()
			resetAudioEffectsBus()
		}
	}
	return sharedAudioContext
}

function decodeBase64DataUrl(dataUrl: string): ArrayBuffer | null {
	const commaIndex = dataUrl.indexOf(',')
	if(commaIndex === -1) {
		return null
	}
	const binaryString = window.atob(dataUrl.slice(commaIndex + 1))
	const bytes = new Uint8Array(binaryString.length)
	for(let index = 0; index < binaryString.length; index += 1) {
		bytes[index] = binaryString.charCodeAt(index)
	}
	return bytes.buffer
}

export async function unlockSharedAudioContext(): Promise<AudioContext | null> {
	const context = obtainAudioContext()
	if(context && context.state === 'suspended') {
		try {
			await context.resume()
		} catch {
			// Will retry on next user gesture
		}
	}
	return context
}

export async function loadAudioAssetBuffer(assetUrl: string): Promise<AudioBuffer | null> {
	if(!assetUrl) {
		return null
	}
	const cached = decodedBuffers.get(assetUrl)
	if(cached) {
		return cached
	}
	const inFlight = pendingLoads.get(assetUrl)
	if(inFlight) {
		return inFlight
	}

	const loadPromise = (async() => {
		const context = obtainAudioContext()
		if(!context) {
			return null
		}
		try {
			const arrayBuffer = assetUrl.startsWith('data:')
				? decodeBase64DataUrl(assetUrl)
				: await (await fetch(assetUrl)).arrayBuffer()
			if(!arrayBuffer) {
				return null
			}
			const audioBuffer = await context.decodeAudioData(arrayBuffer)
			decodedBuffers.set(assetUrl, audioBuffer)
			return audioBuffer
		} catch {
			return null
		} finally {
			pendingLoads.delete(assetUrl)
		}
	})()

	pendingLoads.set(assetUrl, loadPromise)
	return loadPromise
}

export function getLoadedAudioDurationSeconds(
	assetUrl: string,
	fallbackSeconds = DEFAULT_AUDIO_DURATION_SECONDS,
): number {
	const buffer = decodedBuffers.get(assetUrl)
	return buffer && typeof buffer.duration === 'number' && buffer.duration > 0
		? buffer.duration
		: fallbackSeconds
}

export async function playAudioAsset(
	assetUrl: string,
	isMuted: () => boolean,
	options?: PlayAudioOptions,
): Promise<boolean> {
	if(isMuted() || !assetUrl) {
		return false
	}
	const buffer = await loadAudioAssetBuffer(assetUrl)
	const context = obtainAudioContext()
	if(!buffer || !context || isMuted()) {
		return false
	}
	void unlockSharedAudioContext()

	if(options?.exclusive) {
		return enqueueExclusivePlayback(assetUrl, isMuted, (url) => ({
			context: obtainAudioContext(),
			buffer: decodedBuffers.get(url) ?? null,
		}))
	}

	const source = context.createBufferSource()
	source.buffer = buffer
	source.connect(obtainStandardEffectsBus(context))
	source.start(0)
	return true
}

export function playSynthesizedToneOnBus(preset: SynthesizedTonePreset, isMuted: boolean): void {
	const context = isMuted ? null : obtainAudioContext()
	if(!context) {
		return
	}
	void unlockSharedAudioContext()

	const startTime = context.currentTime
	const destinationBus = obtainStandardEffectsBus(context)

	TONE_FREQUENCIES[preset].forEach((frequency, index) => {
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

export function playRisingPopOnBus(comboCount: number, isMuted: boolean): void {
	const context = isMuted ? null : obtainAudioContext()
	if(!context) {
		return
	}
	void unlockSharedAudioContext()

	const now = context.currentTime
	const clampedCombo = Math.min(Math.max(0, comboCount), RISING_POP_COMBO_CAP)
	const baseFrequency = RISING_POP_BASE_HERTZ + clampedCombo * RISING_POP_STEP_HERTZ
	const oscillator = context.createOscillator()
	const gainNode = context.createGain()

	oscillator.type = 'sine'
	oscillator.frequency.setValueAtTime(baseFrequency, now)
	oscillator.frequency.exponentialRampToValueAtTime(
		baseFrequency * RISING_POP_PITCH_MULTIPLIER,
		now + 0.055,
	)
	gainNode.gain.setValueAtTime(RISING_POP_GAIN, now)
	gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

	oscillator.connect(gainNode)
	gainNode.connect(obtainStandardEffectsBus(context))
	oscillator.start(now)
	oscillator.stop(now + RISING_POP_DURATION_SECONDS)
}

export function playCountdownToneOnBus(isGo: boolean, isMuted: boolean): void {
	const context = isMuted ? null : obtainAudioContext()
	if(!context) {
		return
	}
	void unlockSharedAudioContext()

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
