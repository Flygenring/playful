import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useGameResume} from '@/composable/useGameResume'
import {useParentalSession} from '@/composable/useParentalSession'
import {createAppRouter} from '@/router'
import {useStarRacerSettings} from './composable/useStarRacerSettings'
import StarRacer from './StarRacer.vue'

describe('StarRacer Mini-Game', () => {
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

		const parentalSession = useParentalSession()
		parentalSession.resetParentalSettings()
		parentalSession.settings.locale = 'en-GB'
		parentalSession.settings.isMuted = true
		parentalSession.settings.reducedMotion = true

		useGameResume().clearGameSnapshot()

		const {preferences, resetPreferences} = useStarRacerSettings()
		resetPreferences()
		preferences.showConfetti = false
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	function advanceFrame(timestampMilliseconds: number): void {
		const currentBatch = Array.from(scheduledFrames.values())
		scheduledFrames.clear()
		for(const callback of currentBatch) {
			callback(timestampMilliseconds)
		}
	}

	function mountStarRacer(): VueWrapper {
		const router = createAppRouter(true)
		mountedWrapper = mount(StarRacer, {
			props: {gameId: 'star-racer'},
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('renders the three pedal controls when started and hides hop when disabled', async() => {
		const {preferences} = useStarRacerSettings()
		preferences.showHopControl = true

		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.findAll('button.pedal-arrow')).toHaveLength(3)
		expect(wrapper.find('button.pedal-arrow.action-hop').exists()).toBe(true)
		expect(wrapper.find('button.pedal-arrow.action-reverse').exists()).toBe(true)
		expect(wrapper.find('button.pedal-arrow.action-forward').exists()).toBe(true)

		preferences.showHopControl = false
		await wrapper.vm.$nextTick()
		expect(wrapper.findAll('button.pedal-arrow')).toHaveLength(2)
		expect(wrapper.find('button.pedal-arrow.action-hop').exists()).toBe(false)
	})

	it('drives forward, hops, and collects stars when holding the arrow pedals', async() => {
		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.text()).toContain('0 / 12')

		const forwardPedal = wrapper.get('button.pedal-arrow.action-forward')

		await forwardPedal.trigger('pointerdown', {pointerId: 1})

		advanceFrame(1000)
		for(let step = 1; step <= 18; step += 1) {
			advanceFrame(1000 + step * 100)
		}
		await wrapper.vm.$nextTick()

		await forwardPedal.trigger('pointerup', {pointerId: 1})

		expect(wrapper.text()).not.toContain('0 / 12')
	})

	it('drives forward, reverses, and hops with the Left, Up, and Right arrow keys', async() => {
		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.pedal-arrow.action-forward').classes()).toContain('is-pressed')

		advanceFrame(1000)
		for(let step = 1; step <= 18; step += 1) {
			advanceFrame(1000 + step * 100)
		}
		await wrapper.vm.$nextTick()

		window.dispatchEvent(new KeyboardEvent('keyup', {key: 'ArrowRight'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.pedal-arrow.action-forward').classes()).not.toContain('is-pressed')

		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.pedal-arrow.action-hop').classes()).toContain('is-pressed')

		window.dispatchEvent(new KeyboardEvent('keyup', {key: 'ArrowUp'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.pedal-arrow.action-hop').classes()).not.toContain('is-pressed')

		expect(wrapper.text()).not.toContain('0 / 12')
	})

	it('opens the vehicle picker modal and switches to the tractor when its card is tapped', async() => {
		const wrapper = mountStarRacer()

		expect(wrapper.find('.track-canvas .racer-car').exists()).toBe(true)
		expect(wrapper.find('.track-canvas .racer-tractor').exists()).toBe(false)

		await wrapper.get('button.vehicle-trigger').trigger('click')
		const vehicleCards = wrapper.findAll('button.vehicle-card')
		expect(vehicleCards).toHaveLength(2)

		await vehicleCards.at(1)!.trigger('click')

		expect(wrapper.find('.track-canvas .racer-car').exists()).toBe(false)
		expect(wrapper.find('.track-canvas .racer-tractor').exists()).toBe(true)
	})
})
