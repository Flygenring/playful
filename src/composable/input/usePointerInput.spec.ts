import {defineComponent, ref} from 'vue'
import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, describe, expect, it, vi} from 'vitest'
import type {NormalizedPointerState} from '@/type/interaction.ts'
import {usePointerInput} from './usePointerInput.ts'

function createSimulatedPointerEvent(
	type: string,
	options: {pointerId: number; clientX: number; clientY: number},
): PointerEvent {
	const event = new Event(type, {bubbles: true, cancelable: true}) as PointerEvent
	Object.defineProperties(event, {
		pointerId: {value: options.pointerId},
		clientX: {value: options.clientX},
		clientY: {value: options.clientY},
	})
	return event
}

describe('usePointerInput', () => {
	let mountedWrapper: VueWrapper | null = null

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	function mountPointerHarness(handlers?: {
		onPointerStart?: (state: NormalizedPointerState) => void
		onPointerMove?: (state: NormalizedPointerState) => void
		onPointerEnd?: (state: NormalizedPointerState) => void
	}) {
		let exposedState!: NormalizedPointerState

		const TestHarness = defineComponent({
			setup() {
				const containerRef = ref<HTMLElement | null>(null)
				const {pointerState} = usePointerInput(containerRef, handlers)
				exposedState = pointerState
				return {containerRef}
			},
			template: '<div ref="containerRef" class="touch-surface" />',
		})

		mountedWrapper = mount(TestHarness)
		const surfaceElement = mountedWrapper.find('.touch-surface').element as HTMLElement

		vi.spyOn(surfaceElement, 'getBoundingClientRect').mockReturnValue({
			left: 100,
			top: 50,
			width: 200,
			height: 400,
			right: 300,
			bottom: 450,
			x: 100,
			y: 50,
			toJSON: () => ({}),
		})

		return {surfaceElement, pointerState: exposedState}
	}

	it('normalises coordinates and clamps values dragged outside container bounds', () => {
		const onPointerStart = vi.fn()
		const onPointerMove = vi.fn()
		const onPointerEnd = vi.fn()
		const {surfaceElement, pointerState} = mountPointerHarness({
			onPointerStart,
			onPointerMove,
			onPointerEnd,
		})

		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerdown', {pointerId: 1, clientX: 200, clientY: 250}),
		)

		expect(pointerState.isActive).toBe(true)
		expect(pointerState.normalizedX).toBeCloseTo(0.5, 5)
		expect(pointerState.normalizedY).toBeCloseTo(0.5, 5)
		expect(onPointerStart).toHaveBeenCalledTimes(1)

		// Drag beyond bottom-right corner (clamps to 1, 1)
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointermove', {pointerId: 1, clientX: 450, clientY: 600}),
		)
		expect(pointerState.normalizedX).toBe(1)
		expect(pointerState.normalizedY).toBe(1)
		expect(onPointerMove).toHaveBeenCalledTimes(1)

		// Drag above top-left corner (clamps to 0, 0)
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointermove', {pointerId: 1, clientX: 20, clientY: 10}),
		)
		expect(pointerState.normalizedX).toBe(0)
		expect(pointerState.normalizedY).toBe(0)

		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerup', {pointerId: 1, clientX: 20, clientY: 10}),
		)
		expect(pointerState.isActive).toBe(false)
		expect(onPointerEnd).toHaveBeenCalledTimes(1)
	})

	it('ignores secondary resting palm touches while a primary finger is active', () => {
		const onPointerStart = vi.fn()
		const onPointerMove = vi.fn()
		const {surfaceElement, pointerState} = mountPointerHarness({
			onPointerStart,
			onPointerMove,
		})

		// Primary finger touches centre
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerdown', {pointerId: 1, clientX: 200, clientY: 250}),
		)
		expect(onPointerStart).toHaveBeenCalledTimes(1)

		// Secondary palm touches bottom-left edge
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerdown', {pointerId: 2, clientX: 100, clientY: 450}),
		)
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointermove', {pointerId: 2, clientX: 110, clientY: 440}),
		)

		expect(onPointerStart).toHaveBeenCalledTimes(1)
		expect(onPointerMove).not.toHaveBeenCalled()
		expect(pointerState.normalizedX).toBeCloseTo(0.5, 5)
		expect(pointerState.normalizedY).toBeCloseTo(0.5, 5)
	})

	it('resets active state on pointercancel so subsequent touches work normally', () => {
		const {surfaceElement, pointerState} = mountPointerHarness()

		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerdown', {pointerId: 1, clientX: 150, clientY: 150}),
		)
		expect(pointerState.isActive).toBe(true)

		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointercancel', {pointerId: 1, clientX: 150, clientY: 150}),
		)
		expect(pointerState.isActive).toBe(false)

		// New finger touch succeeds after cancellation
		surfaceElement.dispatchEvent(
			createSimulatedPointerEvent('pointerdown', {pointerId: 3, clientX: 250, clientY: 350}),
		)
		expect(pointerState.isActive).toBe(true)
		expect(pointerState.normalizedX).toBeCloseTo(0.75, 5)
	})
})
