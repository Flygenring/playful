import { onMounted, onUnmounted, ref, watch } from 'vue'
import {MAXIMUM_FRAME_DELTA_SECONDS, MILLISECONDS_PER_SECOND} from '@/constant/time.ts'
import type {GameLoopOptions} from '@/type/engine.ts'

/**
 * Manages a `requestAnimationFrame` loop with clamped delta timing,
 * automatic pausing when the document becomes hidden (`visibilitychange`),
 * and optional Screen Wake Lock acquisition to prevent iPadOS from dimming during play.
 */
export function useGameLoop(options: GameLoopOptions) {
	const isRunning = ref(false)
	const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)

	let animationFrameId: number | null = null
	let previousTimestampMilliseconds: number | null = null
	let accumulatedElapsedSeconds = 0
	let wakeLockSentinel: WakeLockSentinel | null = null

	async function requestDisplayWakeLock(): Promise<void> {
		if (options.enableWakeLock === false || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
			return
		}
		try {
			wakeLockSentinel = await navigator.wakeLock.request('screen')
		} catch {
			// Gracefully ignore when battery saver or browser policy denies Wake Lock
			wakeLockSentinel = null
		}
	}

	async function releaseDisplayWakeLock(): Promise<void> {
		if (!wakeLockSentinel) {
			return
		}
		try {
			await wakeLockSentinel.release()
		} catch {
			// Ignore already-released sentinel errors
		} finally {
			wakeLockSentinel = null
		}
	}

	function shouldLoopBeActive(): boolean {
		const blockedByExternalPause = options.isExternallyPaused?.value ?? false
		return isRunning.value && !isDocumentHidden.value && !blockedByExternalPause
	}

	function executeAnimationFrame(currentTimestampMilliseconds: number): void {
		if (!shouldLoopBeActive()) {
			animationFrameId = null
			previousTimestampMilliseconds = null
			return
		}

		if (previousTimestampMilliseconds !== null) {
			const rawDeltaSeconds =
				(currentTimestampMilliseconds - previousTimestampMilliseconds) / MILLISECONDS_PER_SECOND
			const clampedDeltaSeconds = Math.min(Math.max(rawDeltaSeconds, 0), MAXIMUM_FRAME_DELTA_SECONDS)
			accumulatedElapsedSeconds += clampedDeltaSeconds
			options.onFrame(clampedDeltaSeconds, accumulatedElapsedSeconds)
		}

		previousTimestampMilliseconds = currentTimestampMilliseconds
		animationFrameId = requestAnimationFrame(executeAnimationFrame)
	}

	function scheduleNextFrame(): void {
		if (animationFrameId === null && shouldLoopBeActive()) {
			previousTimestampMilliseconds = null
			animationFrameId = requestAnimationFrame(executeAnimationFrame)
			void requestDisplayWakeLock()
		}
	}

	function cancelScheduledFrame(): void {
		if (animationFrameId !== null) {
			cancelAnimationFrame(animationFrameId)
			animationFrameId = null
		}
		previousTimestampMilliseconds = null
		void releaseDisplayWakeLock()
	}

	function startLoop(): void {
		isRunning.value = true
		scheduleNextFrame()
	}

	function stopLoop(): void {
		isRunning.value = false
		cancelScheduledFrame()
	}

	function syncLoopWithDocumentVisibility(): void {
		isDocumentHidden.value = document.hidden
		if (shouldLoopBeActive()) {
			scheduleNextFrame()
		} else {
			cancelScheduledFrame()
		}
	}

	if (options.isExternallyPaused) {
		watch(options.isExternallyPaused, (paused) => {
			if (paused) {
				cancelScheduledFrame()
			} else {
				scheduleNextFrame()
			}
		})
	}

	onMounted(() => {
		document.addEventListener('visibilitychange', syncLoopWithDocumentVisibility)
	})

	onUnmounted(() => {
		document.removeEventListener('visibilitychange', syncLoopWithDocumentVisibility)
		stopLoop()
	})

	return {
		isRunning,
		isDocumentHidden,
		startLoop,
		stopLoop,
	}
}
