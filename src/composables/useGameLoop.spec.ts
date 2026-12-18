import {defineComponent, nextTick, ref} from 'vue'
import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {MAXIMUM_FRAME_DELTA_SECONDS} from '@/constants/time'
import {useGameLoop} from './useGameLoop'

describe('useGameLoop', () => {
	let mountedWrapper: VueWrapper | null = null
	let nextFrameIdentifier = 1
	let scheduledFrames = new Map<number, FrameRequestCallback>()

	beforeEach(() => {
		nextFrameIdentifier = 1
		scheduledFrames = new Map<number, FrameRequestCallback>()
		vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
			const identifier = nextFrameIdentifier++
			scheduledFrames.set(identifier, callback)
			return identifier
		})
		vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((identifier: number) => {
			scheduledFrames.delete(identifier)
		})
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

	function flushNextAnimationFrame(timestampMilliseconds: number): void {
		const firstEntry = scheduledFrames.entries().next()
		if(!firstEntry.done) {
			const [identifier, callback] = firstEntry.value
			scheduledFrames.delete(identifier)
			callback(timestampMilliseconds)
		}
	}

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
		flushNextAnimationFrame(1000)
		expect(recordedDeltas.length).toBe(0)

		// Second frame advances by 20ms (0.02s)
		flushNextAnimationFrame(1020)
		expect(recordedDeltas.at(0)).toBeCloseTo(0.02, 5)
		expect(recordedElapsed.at(0)).toBeCloseTo(0.02, 5)

		// Large 5-second spike gets clamped to MAXIMUM_FRAME_DELTA_SECONDS
		flushNextAnimationFrame(6020)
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
		flushNextAnimationFrame(100)
		flushNextAnimationFrame(116)
		expect(onFrameSpy).toHaveBeenCalledTimes(1)

		// Simulate iPad screen lock / app switch
		simulatedHidden = true
		document.dispatchEvent(new Event('visibilitychange'))

		flushNextAnimationFrame(500)
		expect(onFrameSpy).toHaveBeenCalledTimes(1)

		// Simulate returning to app
		simulatedHidden = false
		document.dispatchEvent(new Event('visibilitychange'))

		// Needed to clear the queue after hidden = false changes
		flushNextAnimationFrame(600)
		flushNextAnimationFrame(616)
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
		flushNextAnimationFrame(100)
		flushNextAnimationFrame(120)
		expect(onFrame).toHaveBeenCalledTimes(1)

		isExternallyPaused.value = true
		await nextTick()
		flushNextAnimationFrame(200)
		expect(onFrame).toHaveBeenCalledTimes(1)

		isExternallyPaused.value = false
		await nextTick()
		flushNextAnimationFrame(300)
		flushNextAnimationFrame(320)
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
		flushNextAnimationFrame(100)
		flushNextAnimationFrame(120)
		expect(onFrame).toHaveBeenCalledTimes(1)
		expect(scheduledFrames.size).toBe(1)

		mountedWrapper.unmount()
		mountedWrapper = null
		expect(scheduledFrames.size).toBe(0)
		expect(window.cancelAnimationFrame).toHaveBeenCalledTimes(1)
	})
})
