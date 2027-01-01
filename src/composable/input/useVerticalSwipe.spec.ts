import {ref} from 'vue'
import {describe, expect, it, vi} from 'vitest'
import {LOBBY_SWIPE_THRESHOLD_PIXELS} from '@/constant/interface'
import {useVerticalSwipe} from './useVerticalSwipe'

function createPointerEvent(
	type: string,
	options: {isPrimary?: boolean; pointerId?: number; clientY?: number},
): PointerEvent {
	const event = new Event(type, {bubbles: true, cancelable: true}) as PointerEvent
	Object.defineProperties(event, {
		isPrimary: {value: options.isPrimary ?? true},
		pointerId: {value: options.pointerId ?? 1},
		clientY: {value: options.clientY ?? 0},
	})
	return event
}

describe('useVerticalSwipe', () => {
	it('triggers swipe callbacks past threshold, damps edge pulls, and suppresses trailing click', () => {
		const canSwipeUp = ref(true)
		const canSwipeDown = ref(false)
		const onSwipeUp = vi.fn()
		const onSwipeDown = vi.fn()

		const swipe = useVerticalSwipe({
			canSwipeUp,
			canSwipeDown,
			reducedMotion: () => false,
			onSwipeUp,
			onSwipeDown,
		})

		// Pulling down at top boundary applies edge damping without triggering callback
		swipe.beginVerticalSwipe(createPointerEvent('pointerdown', {clientY: 200}))
		swipe.trackVerticalSwipe(createPointerEvent('pointermove', {clientY: 230}))
		expect(swipe.swipeTrackStyle.value.transform).toContain('translate3d(0,')
		swipe.finishVerticalSwipe(createPointerEvent('pointerup', {clientY: 230}))
		expect(onSwipeDown).not.toHaveBeenCalled()

		// Swiping upward past threshold triggers onSwipeUp and suppresses the subsequent click
		swipe.beginVerticalSwipe(createPointerEvent('pointerdown', {clientY: 300}))
		swipe.trackVerticalSwipe(
			createPointerEvent('pointermove', {clientY: 300 - LOBBY_SWIPE_THRESHOLD_PIXELS - 15}),
		)
		swipe.finishVerticalSwipe(
			createPointerEvent('pointerup', {clientY: 300 - LOBBY_SWIPE_THRESHOLD_PIXELS - 15}),
		)
		expect(onSwipeUp).toHaveBeenCalledTimes(1)

		const clickEvent = new MouseEvent('click', {bubbles: true, cancelable: true})
		const stopPropagationSpy = vi.spyOn(clickEvent, 'stopPropagation')
		swipe.suppressClickAfterSwipe(clickEvent)
		expect(stopPropagationSpy).toHaveBeenCalledTimes(1)
	})
})
