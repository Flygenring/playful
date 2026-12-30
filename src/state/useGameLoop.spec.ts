import {defineComponent, nextTick, ref} from 'vue'
import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {MAXIMUM_FRAME_DELTA_SECONDS} from '@/constant/time.ts'
import {installAnimationFrameMock, type AnimationFrameController} from '@/test/animationFrameMock.ts'
import {useGameLoop} from './useGameLoop.ts'

describe('useGameLoop', () => {
	let mountedWrapper: VueWrapper | null = null
	let animationFrames!: AnimationFrameController

	beforeEach(() => {
		animationFrames = installAnimationFrameMock()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
		Object.defineProperty(document, 'hidden', {value: false, configurable: true})
	})

	it('calculates clamped delta time and elapsed time across frames', () => {
		const recordedDeltas = new Array<number>()
		const recordedElapsed = new Array<number>()

		const TestHarness = defineComponent({
			setup() {
				const loop = useGameLoop({
					enableWakeLock: false,
					onFrame: (deltaSeconds, elapsedSeconds) => {
						recordedDeltas.push(deltaSeconds)
						recordedElapsed.push(elapsedSeconds)
					},
				})
				loop.startLoop()
				return {}
			},
			template: '<div />',
		})

		mountedWrapper = mount(TestHarness)

		// First frame establishes baseline timestamp
		animationFrames.flushNextFrame(1000)
		expect(recordedDeltas.length).toBe(0)

		// Second frame advances by 20ms (0.02s)
		animationFrames.flushNextFrame(1020)
		expect(recordedDeltas.at(0)).toBeCloseTo(0.02, 5)
		expect(recordedElapsed.at(0)).toBeCloseTo(0.02, 5)

		// Large 5-second spike gets clamped to MAXIMUM_FRAME_DELTA_SECONDS
		animationFrames.flushNextFrame(6020)
		expect(recordedDeltas.at(1)).toBe(MAXIMUM_FRAME_DELTA_SECONDS)
	})

	it('pauses automatically when document becomes hidden and resumes when visible', () => {
		const onFrameSpy = vi.fn()
		const isExternallyPaused = ref(false)
		let simulatedHidden = false
		vi.spyOn(document, 'hidden', 'get').mockImplementation(() => simulatedHidden)

		const TestHarness = defineComponent({
			setup() {
				const loop = useGameLoop({
					enableWakeLock: false,
					isExternallyPaused,
					onFrame: onFrameSpy,
				})
				loop.startLoop()
				return {}
			},
			template: '<div />',
		})

		mountedWrapper = mount(TestHarness)
		animationFrames.flushNextFrame(100)
		animationFrames.flushNextFrame(116)
		expect(onFrameSpy).toHaveBeenCalledTimes(1)

		// Simulate iPad screen lock / app switch
		simulatedHidden = true
		document.dispatchEvent(new Event('visibilitychange'))

		animationFrames.flushNextFrame(500)
		expect(onFrameSpy).toHaveBeenCalledTimes(1)

		// Simulate returning to app
		simulatedHidden = false
		document.dispatchEvent(new Event('visibilitychange'))

		// Needed to clear the queue after hidden = false changes
		animationFrames.flushNextFrame(600)
		animationFrames.flushNextFrame(616)
		expect(onFrameSpy).toHaveBeenCalledTimes(2)
	})

	it('pauses frame updates when isExternallyPaused becomes true and resumes cleanly when false', async() => {
		const onFrame = vi.fn()
		const isExternallyPaused = ref(false)

		const TestHarness = defineComponent({
			setup() {
				const loop = useGameLoop({enableWakeLock: false, onFrame, isExternallyPaused})
				loop.startLoop()
				return {}
			},
			template: '<div />',
		})

		mountedWrapper = mount(TestHarness)
		animationFrames.flushNextFrame(100)
		animationFrames.flushNextFrame(120)
		expect(onFrame).toHaveBeenCalledTimes(1)

		isExternallyPaused.value = true
		await nextTick()
		animationFrames.flushNextFrame(200)
		expect(onFrame).toHaveBeenCalledTimes(1)

		isExternallyPaused.value = false
		await nextTick()
		animationFrames.flushNextFrame(300)
		animationFrames.flushNextFrame(320)
		expect(onFrame).toHaveBeenCalledTimes(2)
	})

	it('acquires Screen Wake Lock when supported and releases it on pause or unmount', async() => {
		const releaseMock = vi.fn().mockResolvedValue(undefined)
		const requestMock = vi.fn().mockResolvedValue({release: releaseMock})
		Object.defineProperty(navigator, 'wakeLock', {
			configurable: true,
			value: {request: requestMock},
		})

		const isExternallyPaused = ref(false)
		const TestHarness = defineComponent({
			setup() {
				const loop = useGameLoop({onFrame: vi.fn(), isExternallyPaused})
				loop.startLoop()
				return {}
			},
			template: '<div />',
		})

		const wrapper = mount(TestHarness)
		await flushPromises()
		expect(requestMock).toHaveBeenCalledWith('screen')

		isExternallyPaused.value = true
		await nextTick()
		await flushPromises()
		expect(releaseMock).toHaveBeenCalledTimes(1)

		wrapper.unmount()
	})

	it('cancels animation frames and removes visibility listeners on component unmount', () => {
		const onFrame = vi.fn()

		const TestHarness = defineComponent({
			setup() {
				const loop = useGameLoop({enableWakeLock: false, onFrame})
				loop.startLoop()
				return {}
			},
			template: '<div />',
		})

		mountedWrapper = mount(TestHarness)
		animationFrames.flushNextFrame(100)
		animationFrames.flushNextFrame(120)
		expect(onFrame).toHaveBeenCalledTimes(1)
		expect(animationFrames.scheduledCount()).toBe(1)

		mountedWrapper.unmount()
		mountedWrapper = null
		expect(animationFrames.scheduledCount()).toBe(0)
		expect(window.cancelAnimationFrame).toHaveBeenCalledTimes(1)
	})
})
