import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composable/useParentalSession'
import {PARENTAL_HOLD_DURATION_MILLISECONDS} from '@/constant/interface'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import {createAppRouter} from '@/router'
import {ROUTE_NAMES} from '@/router/routes'
import {SECONDS_PER_MINUTE} from '@/constant/time'
import Game from './Game.vue'

describe('Game Stage Playtime & Cooldown Lifecycle', () => {
	let mountedWrapper: VueWrapper | null = null
	let nextFrameIdentifier = 1
	let scheduledFrames = new Map<number, FrameRequestCallback>()

	beforeEach(() => {
		vi.useFakeTimers()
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
		session.resetParentalSettings()
		session.settings.locale = 'en-GB'
		session.settings.cooldownDurationMinutes = 5
		session.setGameplayActive(false)
		session.updateSessionLimitMinutes(2)
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		useParentalSession().setGameplayActive(false)
		vi.useRealTimers()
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
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return {wrapper: mountedWrapper, router}
	}

	it('advances active playtime only while gameplay is active, pauses during modals, and opens CooldownOverlay at zero', async() => {
		const session = useParentalSession()
		const {wrapper} = await mountGameStage()

		// Playtime does not count down before gameplay starts
		advanceFrame(1000)
		advanceFrame(1100)
		expect(session.remainingPlaySeconds.value).toBe(2 * SECONDS_PER_MINUTE)

		// Start active gameplay (120s <= 300s threshold -> caution zone)
		session.setGameplayActive(true)
		await flushPromises()
		expect(wrapper.find('.playtime-badge').classes()).toContain('is-caution')

		// Establish baseline timestamp and advance 80 seconds (120s -> 40s remaining)
		advanceFrame(1200)
		for(let step = 1; step <= 800; step += 1) {
			advanceFrame(1200 + step * 100)
		}
		await flushPromises()

		expect(session.remainingPlaySeconds.value).toBeCloseTo(40, 1)
		const badge = wrapper.find('.playtime-badge')
		expect(badge.classes()).toContain('is-urgent')
		expect(badge.text()).toBe(`${Math.ceil(session.remainingPlaySeconds.value)}s`)
		expect(wrapper.find('.cooldown-overlay').exists()).toBe(false)

		// Opening a modal pauses playtime countdown
		session.registerOpenModal()
		await flushPromises()
		advanceFrame(90000)
		expect(session.remainingPlaySeconds.value).toBeCloseTo(40, 1)
		session.unregisterOpenModal()
		await flushPromises()

		// Exhaust remaining 40 seconds plus one extra tick to clear floating-point epsilon
		advanceFrame(90100)
		for(let step = 1; step <= 401; step += 1) {
			advanceFrame(90100 + step * 100)
		}
		await flushPromises()

		expect(session.isCooldownActive.value).toBe(true)
		expect(wrapper.find('.cooldown-overlay').exists()).toBe(true)
		expect(scheduledFrames.size).toBe(0)
	})

	it('pauses playtime countdown when the document becomes hidden', async() => {
		const session = useParentalSession()
		session.setGameplayActive(true)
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

	it('allows opening General Settings and Parental Gate from the in-game header gear', async() => {
		const {wrapper} = await mountGameStage()
		const gearTrigger = wrapper.get('button.gear-trigger-action')

		await gearTrigger.trigger('pointerdown', {isPrimary: true, pointerId: 2})
		vi.advanceTimersByTime(150)
		await gearTrigger.trigger('pointerup', {isPrimary: true, pointerId: 2})
		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.user.settings.title)

		await wrapper.get('.modal-card .action-trigger.variant-primary').trigger('click')
		expect(wrapper.text()).not.toContain(ENGLISH_BRITISH_DICTIONARY.user.settings.title)

		await gearTrigger.trigger('pointerdown', {isPrimary: true, pointerId: 3})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)
		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)
	})
})
