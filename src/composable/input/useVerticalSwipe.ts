import {computed, ref, type Ref} from 'vue'
import {
	LOBBY_SWIPE_EDGE_RESISTANCE,
	LOBBY_SWIPE_MAX_DRAG_PIXELS,
	LOBBY_SWIPE_THRESHOLD_PIXELS,
} from '@/constant/interface'

export interface VerticalSwipeOptions {
	readonly canSwipeUp: Ref<boolean>
	readonly canSwipeDown: Ref<boolean>
	readonly reducedMotion: () => boolean
	readonly onSwipeUp: () => void
	readonly onSwipeDown: () => void
}

/**
 * Tracks vertical primary-pointer drag gestures with edge resistance,
 * threshold callbacks, and post-swipe click suppression.
 */
export function useVerticalSwipe(options: VerticalSwipeOptions) {
	const activeSwipePointerId = ref<number | null>(null)
	const swipeStartCoordinateY = ref(0)
	const swipeCurrentCoordinateY = ref(0)
	const shouldSuppressClick = ref(false)

	const activeDragOffsetPixels = computed<number>(() => {
		if(activeSwipePointerId.value === null || options.reducedMotion()) {
			return 0
		}
		const rawDelta = swipeCurrentCoordinateY.value - swipeStartCoordinateY.value
		const isPullingPastTop = rawDelta > 0 && !options.canSwipeDown.value
		const isPullingPastBottom = rawDelta < 0 && !options.canSwipeUp.value
		const dampedDelta =
			isPullingPastTop || isPullingPastBottom
				? rawDelta * LOBBY_SWIPE_EDGE_RESISTANCE
				: rawDelta

		return Math.max(
			-LOBBY_SWIPE_MAX_DRAG_PIXELS,
			Math.min(LOBBY_SWIPE_MAX_DRAG_PIXELS, dampedDelta),
		)
	})

	const swipeTrackStyle = computed<Record<string, string>>(() => ({
		transform:
			activeDragOffsetPixels.value !== 0
				? `translate3d(0, ${activeDragOffsetPixels.value}px, 0)`
				: '',
		transition:
			activeSwipePointerId.value !== null
				? 'none'
				: 'transform 340ms cubic-bezier(0.22, 1.18, 0.36, 1)',
	}))

	function beginVerticalSwipe(event: PointerEvent): void {
		if(!event.isPrimary || activeSwipePointerId.value !== null) {
			return
		}
		activeSwipePointerId.value = event.pointerId
		swipeStartCoordinateY.value = event.clientY
		swipeCurrentCoordinateY.value = event.clientY
		shouldSuppressClick.value = false
	}

	function trackVerticalSwipe(event: PointerEvent): void {
		if(event.isPrimary && event.pointerId === activeSwipePointerId.value) {
			swipeCurrentCoordinateY.value = event.clientY
		}
	}

	function finishVerticalSwipe(event: PointerEvent): void {
		if(!event.isPrimary || event.pointerId !== activeSwipePointerId.value) {
			return
		}
		const verticalTravelPixels = swipeCurrentCoordinateY.value - swipeStartCoordinateY.value
		activeSwipePointerId.value = null

		if(Math.abs(verticalTravelPixels) < LOBBY_SWIPE_THRESHOLD_PIXELS) {
			return
		}
		shouldSuppressClick.value = true
		if(verticalTravelPixels < 0) {
			options.onSwipeUp()
		} else {
			options.onSwipeDown()
		}
	}

	function cancelVerticalSwipe(event: PointerEvent): void {
		if(event.pointerId === activeSwipePointerId.value) {
			activeSwipePointerId.value = null
		}
	}

	function suppressClickAfterSwipe(event: MouseEvent): void {
		if(shouldSuppressClick.value) {
			event.stopPropagation()
			shouldSuppressClick.value = false
		}
	}

	return {
		swipeTrackStyle,
		beginVerticalSwipe,
		trackVerticalSwipe,
		finishVerticalSwipe,
		cancelVerticalSwipe,
		suppressClickAfterSwipe,
	}
}
