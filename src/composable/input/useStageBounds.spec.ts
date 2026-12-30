import {defineComponent, ref} from 'vue'
import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {useStageBounds} from './useStageBounds.ts'

describe('useStageBounds', () => {
	let mountedWrapper: VueWrapper | null = null

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	it('measures container dimensions on mount and resize, and translates local and client coordinates', () => {
		let captured!: ReturnType<typeof useStageBounds>

		const Harness = defineComponent({
			setup() {
				const stageReference = ref<HTMLElement | null>(null)
				captured = useStageBounds(stageReference)
				return {stageReference}
			},
			template: '<div ref="stageReference" class="stage-box" />',
		})

		mountedWrapper = mount(Harness)
		const element = mountedWrapper.get('.stage-box').element as HTMLElement

		vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
			left: 40,
			top: 60,
			width: 800,
			height: 400,
			right: 840,
			bottom: 460,
			x: 40,
			y: 60,
			toJSON: () => ({}),
		})

		window.dispatchEvent(new Event('resize'))

		expect(captured.dimensions.value).toEqual({width: 800, height: 400})
		expect(captured.aspectRatio.value).toBe(2)

		const pointerEvent = new Event('pointerdown') as PointerEvent
		Object.defineProperties(pointerEvent, {
			clientX: {value: 240},
			clientY: {value: 160},
		})

		expect(captured.toLocalCoordinates(pointerEvent)).toEqual({x: 200, y: 100})
		expect(captured.toClientCoordinates({x: 200, y: 100})).toEqual({x: 240, y: 160})
	})
})
