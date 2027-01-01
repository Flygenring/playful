import {
	DEFAULT_AUDIO_DURATION_SECONDS,
	DUCK_ATTACK_SECONDS,
	DUCK_RELEASE_SECONDS,
	DUCKED_STANDARD_GAIN,
	EXCLUSIVE_TAIL_PADDING_SECONDS,
	FULL_STANDARD_GAIN,
} from '@/constant/audio'
import {MILLISECONDS_PER_SECOND} from '@/constant/time'

interface QueuedExclusiveClip {
	readonly assetUrl: string
	readonly isMuted: () => boolean
	readonly resolveStarted: (didPlay: boolean) => void
}

let standardEffectsBusGain: GainNode | null = null
let isExclusiveClipPlaying = false
let exclusiveFallbackTimer: ReturnType<typeof setTimeout> | null = null
const exclusiveAudioQueue = new Array<QueuedExclusiveClip>()

export function resetAudioEffectsBus(): void {
	standardEffectsBusGain = null
}

export function obtainStandardEffectsBus(context: AudioContext): AudioNode {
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

function startExclusiveBufferNow(
	context: AudioContext,
	buffer: AudioBuffer,
	onDrainNext: () => void,
): boolean {
	isExclusiveClipPlaying = true
	obtainStandardEffectsBus(context)
	updateStandardEffectsDucking(context, true)

	const source = context.createBufferSource()
	source.buffer = buffer
	source.connect(context.destination)

	let hasFinished = false
	const completeClip = () => {
		if(hasFinished) {
			return
		}
		hasFinished = true
		onDrainNext()
	}

	const durationSeconds =
		typeof buffer.duration === 'number' && buffer.duration > 0
			? buffer.duration
			: DEFAULT_AUDIO_DURATION_SECONDS
	exclusiveFallbackTimer = setTimeout(
		completeClip,
		Math.ceil((durationSeconds + EXCLUSIVE_TAIL_PADDING_SECONDS) * MILLISECONDS_PER_SECOND),
	)
	source.onended = completeClip
	source.start(0)
	return true
}

export function enqueueExclusivePlayback(
	assetUrl: string,
	isMuted: () => boolean,
	resolveContextAndBuffer: (url: string) => {context: AudioContext | null; buffer: AudioBuffer | null},
): Promise<boolean> {
	const drainQueue = () => {
		if(exclusiveFallbackTimer !== null) {
			clearTimeout(exclusiveFallbackTimer)
			exclusiveFallbackTimer = null
		}
		isExclusiveClipPlaying = false

		while(exclusiveAudioQueue.length > 0) {
			const nextItem = exclusiveAudioQueue.shift()
			if(!nextItem) {
				break
			}
			if(nextItem.isMuted()) {
				nextItem.resolveStarted(false)
				continue
			}
			const {context, buffer} = resolveContextAndBuffer(nextItem.assetUrl)
			if(context && buffer) {
				const started = startExclusiveBufferNow(context, buffer, drainQueue)
				nextItem.resolveStarted(started)
				if(started) {
					return
				}
			} else {
				nextItem.resolveStarted(false)
			}
		}

		updateStandardEffectsDucking(resolveContextAndBuffer(assetUrl).context, false)
	}

	if(isExclusiveClipPlaying) {
		return new Promise<boolean>((resolve) => {
			exclusiveAudioQueue.push({
				assetUrl,
				isMuted,
				resolveStarted: resolve,
			})
		})
	}

	const {context, buffer} = resolveContextAndBuffer(assetUrl)
	if(!context || !buffer) {
		return Promise.resolve(false)
	}
	return Promise.resolve(startExclusiveBufferNow(context, buffer, drainQueue))
}
