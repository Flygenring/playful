import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composables/useParentalSession'
import {createAppRouter} from '@/router'
import {ROUTE_NAMES} from '@/router/routes'
import {SECONDS_PER_MINUTE} from '@/constants/time'
import Game from './Game.vue'

describe('Game Stage Playtime & Cooldown Lifecycle', () => {
	let mountedWrapper: VueWrapper | null = null
	let nextFrameIdentifier = 1
	let scheduledFrames = new Map<number, FrameRequestCallback>()

	beforeEach(() => {
		localStorage.clear()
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

		const session = useParentalSession()
		session.settings.cooldownDurationMinutes = 5
		session.updateSessionLimitMinutes(2)
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
		Object.defineProperty(document, 'hidden', {value: false, configurable: true})
	})

	function advanceFrame(timestampMilliseconds: number): void {
		const firstEntry = scheduledFrames.entries().next()
		if(!firstEntry.done) {
			const [identifier, callback] = firstEntry.value
			scheduledFrames.delete(identifier)
			callback(timestampMilliseconds)
		}
	}

	async function mountGameStage() {
		const router = createAppRouter(true)
		await router.push('/game/test-adventure')
		await router.isReady()

		mountedWrapper = mount(Game, {
			props: {gameId: 'test-adventure'},
			global: {plugins: [router]},
		})
		return {wrapper: mountedWrapper, router}
	}

	it('advances active playtime across frames, shows warning pill under 60s, and opens CooldownOverlay at zero', async() => {
		const session = useParentalSession()
		const {wrapper} = await mountGameStage()

		// Establish baseline timestamp
		advanceFrame(1000)

		// Advance 80 seconds (120s -> 40s remaining, inside 60s warning zone)
		for(let step = 1; step <= 800; step += 1) {
			advanceFrame(1000 + step * 100)
		}
		await flushPromises()

		expect(session.remainingPlaySeconds.value).toBeCloseTo(40, 1)
		expect(wrapper.find('.warning-pill').exists()).toBe(true)
		expect(wrapper.find('.cooldown-overlay').exists()).toBe(false)

		// Exhaust remaining 40 seconds plus one extra tick to clear floating-point epsilon
		for(let step = 801; step <= 1201; step += 1) {
			advanceFrame(1000 + step * 100)
		}
		await flushPromises()

		expect(session.isCooldownActive.value).toBe(true)
		expect(wrapper.find('.cooldown-overlay').exists()).toBe(true)
		expect(scheduledFrames.size).toBe(0)
	})

	it('pauses playtime countdown when the document becomes hidden', async() => {
		const session = useParentalSession()
		await mountGameStage()
		let simulatedHidden = false
		vi.spyOn(document, 'hidden', 'get').mockImplementation(() => simulatedHidden)

		advanceFrame(1000)
		advanceFrame(1100)
		const playtimeAfterFirstTick = session.remainingPlaySeconds.value
		expect(playtimeAfterFirstTick).toBeLessThan(2 * SECONDS_PER_MINUTE)

		simulatedHidden = true
		document.dispatchEvent(new Event('visibilitychange'))

		advanceFrame(2000)
		expect(session.remainingPlaySeconds.value).toBe(playtimeAfterFirstTick)
	})

	it('navigates back to the home lobby when the exit trigger is clicked', async() => {
		const {wrapper, router} = await mountGameStage()
		const pushSpy = vi.spyOn(router, 'push')

		await wrapper.find('.exit-trigger').trigger('click')
		await flushPromises()

		expect(pushSpy).toHaveBeenCalledWith({name: ROUTE_NAMES.home})
	})
})
