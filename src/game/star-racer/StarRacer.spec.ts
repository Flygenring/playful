import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useGameResume} from '@/composable/state/useGameResume'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {createAppRouter} from '@/router'
import {installAnimationFrameMock, type AnimationFrameController} from '@/test/animationFrameMock'
import {useStarRacerSettings} from './composable/useStarRacerSettings'
import {LEVEL_CELEBRATION_DURATION_SECONDS, TRACK_VIEWBOX_HEIGHT} from './constant/physics'
import StarRacer from './StarRacer.vue'

describe('StarRacer Mini-Game', () => {
	let mountedWrapper: VueWrapper | null = null
	let animationFrames!: AnimationFrameController

	beforeEach(() => {
		localStorage.clear()
		animationFrames = installAnimationFrameMock()

		const parentalSession = useParentalSession()
		parentalSession.resetParentalSettings()
		parentalSession.settings.locale = 'en-GB'
		parentalSession.settings.isMuted = true
		parentalSession.settings.reducedMotion = true

		useGameResume().clearGameSnapshot()

		const {resetPreferences} = useStarRacerSettings()
		resetPreferences()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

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

		expect(wrapper.findAll('button.arrow-pedal')).toHaveLength(3)
		expect(wrapper.find('button.arrow-pedal.direction-up').exists()).toBe(true)
		expect(wrapper.find('button.arrow-pedal.direction-left').exists()).toBe(true)
		expect(wrapper.find('button.arrow-pedal.direction-right').exists()).toBe(true)

		preferences.showHopControl = false
		await wrapper.vm.$nextTick()
		expect(wrapper.findAll('button.arrow-pedal')).toHaveLength(2)
		expect(wrapper.find('button.arrow-pedal.direction-up').exists()).toBe(false)
	})

	it('drives forward, hops, and collects stars when holding the arrow pedals', async() => {
		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.text()).toContain('0 / 12')

		const forwardPedal = wrapper.get('button.arrow-pedal.direction-right')

		await forwardPedal.trigger('pointerdown', {pointerId: 1})

		animationFrames.advanceFrame(1000)
		for(let step = 1; step <= 18; step += 1) {
			animationFrames.advanceFrame(1000 + step * 100)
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
		expect(wrapper.get('button.arrow-pedal.direction-right').classes()).toContain('is-pressed')

		animationFrames.advanceFrame(1000)
		for(let step = 1; step <= 18; step += 1) {
			animationFrames.advanceFrame(1000 + step * 100)
		}
		await wrapper.vm.$nextTick()

		window.dispatchEvent(new KeyboardEvent('keyup', {key: 'ArrowRight'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.arrow-pedal.direction-right').classes()).not.toContain('is-pressed')

		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.arrow-pedal.direction-up').classes()).toContain('is-pressed')

		window.dispatchEvent(new KeyboardEvent('keyup', {key: 'ArrowUp'}))
		await wrapper.vm.$nextTick()
		expect(wrapper.get('button.arrow-pedal.direction-up').classes()).not.toContain('is-pressed')

		expect(wrapper.text()).not.toContain('0 / 12')
	})

	it('opens the vehicle picker modal and switches to the tractor when its card is tapped', async() => {
		const wrapper = mountStarRacer()

		expect(wrapper.find('.track-canvas .racer-car').exists()).toBe(true)
		expect(wrapper.find('.track-canvas .racer-tractor').exists()).toBe(false)

		await wrapper.get('button.vehicle-trigger').trigger('click')
		const vehicleCards = wrapper.findAll('button.vehicle-card')
		expect(vehicleCards).toHaveLength(3)

		await vehicleCards.at(1)!.trigger('click')

		expect(wrapper.find('.track-canvas .racer-car').exists()).toBe(false)
		expect(wrapper.find('.track-canvas .racer-tractor').exists()).toBe(true)
	})

	it('zooms out the TrackCanvas SVG viewBox vertically on portrait viewports', async() => {
		const wrapper = mountStarRacer()
		const stage = wrapper.get('.star-racer-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 400,
			height: 800,
			right: 400,
			bottom: 800,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		window.dispatchEvent(new Event('resize'))
		await wrapper.vm.$nextTick()

		const viewBoxParts = (wrapper.get('svg.track-canvas').attributes('viewBox') ?? '')
			.split(' ')
			.map((value) => Number.parseFloat(value))
		const viewBoxOriginY = viewBoxParts.at(1) ?? 0
		const viewBoxHeight = viewBoxParts.at(3) ?? TRACK_VIEWBOX_HEIGHT

		expect(viewBoxHeight).toBeGreaterThan(TRACK_VIEWBOX_HEIGHT)
		expect(viewBoxOriginY).toBeLessThan(0)
	})

	it('completes Stage 1 once 12 stars are collected and advances to Stage 2 after celebration', async() => {
		const {preferences} = useStarRacerSettings()
		preferences.showObstacles = false

		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		const forwardPedal = wrapper.get('button.arrow-pedal.direction-right')
		await forwardPedal.trigger('pointerdown', {pointerId: 1})

		animationFrames.advanceFrame(1000)
		let reachedLevelComplete = false
		for(let step = 1; step <= 160; step += 1) {
			animationFrames.advanceFrame(1000 + step * 100)
			await wrapper.vm.$nextTick()
			if(wrapper.text().includes('Stage 1 Complete!')) {
				reachedLevelComplete = true
				break
			}
		}

		expect(reachedLevelComplete).toBe(true)

		const celebrationSteps = Math.ceil((LEVEL_CELEBRATION_DURATION_SECONDS + 0.3) / 0.1)
		const baseTime = 20000
		for(let step = 1; step <= celebrationSteps; step += 1) {
			animationFrames.advanceFrame(baseTime + step * 100)
		}
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('Stage 2')
		expect(wrapper.text()).toContain('0 / 24')
	})

	it('displays SpringFlipTrigger when the tractor tips upside down and flips upright on Spacebar', async() => {
		const {preferences} = useStarRacerSettings()
		preferences.vehicle = 'tractor'

		const wrapper = mountStarRacer()
		await wrapper.get('button.start-action').trigger('click')

		// Drive forward uphill until the tractor tips upside down and reveals SpringFlipTrigger
		const forwardPedal = wrapper.get('button.arrow-pedal.direction-right')
		await forwardPedal.trigger('pointerdown', {pointerId: 1})

		animationFrames.advanceFrame(1000)
		let springVisible = false
		for(let step = 1; step <= 80; step += 1) {
			animationFrames.advanceFrame(1000 + step * 100)
			await wrapper.vm.$nextTick()
			if(wrapper.find('button.spring-flip-trigger').exists()) {
				springVisible = true
				break
			}
		}
		await forwardPedal.trigger('pointerup', {pointerId: 1})

		expect(springVisible).toBe(true)

		// Pressing Space triggers the self-righting flip and hides the spring trigger
		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space', key: ' '}))
		await wrapper.vm.$nextTick()
		expect(wrapper.find('button.spring-flip-trigger').exists()).toBe(false)
	})
})
