import {vi} from 'vitest'

export interface AnimationFrameController {
	advanceFrame: (timestampMilliseconds: number) => void
	flushNextFrame: (timestampMilliseconds: number) => void
	scheduledCount: () => number
}

/**
 * Installs deterministic `requestAnimationFrame` and `cancelAnimationFrame` spies
 * on `window` so animation loops and physics tests can step frames synchronously.
 */
export function installAnimationFrameMock(): AnimationFrameController {
	let nextFrameIdentifier = 1
	const scheduledFrames = new Map<number, FrameRequestCallback>()

	vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
		const identifier = nextFrameIdentifier++
		scheduledFrames.set(identifier, callback)
		return identifier
	})

	vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((identifier: number) => {
		scheduledFrames.delete(identifier)
	})

	function advanceFrame(timestampMilliseconds: number): void {
		const currentBatch = Array.from(scheduledFrames.values())
		scheduledFrames.clear()
		for(const callback of currentBatch) {
			callback(timestampMilliseconds)
		}
	}

	function flushNextFrame(timestampMilliseconds: number): void {
		const firstEntry = scheduledFrames.entries().next()
		if(!firstEntry.done) {
			const [identifier, callback] = firstEntry.value
			scheduledFrames.delete(identifier)
			callback(timestampMilliseconds)
		}
	}

	function scheduledCount(): number {
		return scheduledFrames.size
	}

	return {
		advanceFrame,
		flushNextFrame,
		scheduledCount,
	}
}
