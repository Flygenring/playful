import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createAppRouter} from '@/router'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useGameResume} from '@/composable/state/useGameResume'
import {useSpeedTapSettings} from '@/game/speed-tap/composable/useSpeedTapSettings'
import {COUNTDOWN_STEP_SECONDS} from '@/game/speed-tap/constant/round'
import {installAnimationFrameMock, type AnimationFrameController} from '@/test/animationFrameMock'
import SpeedTap from './SpeedTap.vue'

describe('SpeedTap Mini-Game', () => {
	let mountedWrapper: VueWrapper | null = null
	let animationFrames!: AnimationFrameController

	beforeEach(() => {
		localStorage.clear()
		animationFrames = installAnimationFrameMock()

		const parentalSession = useParentalSession()
		parentalSession.resetParentalSettings()
		parentalSession.settings.isMuted = true
		parentalSession.settings.reducedMotion = true

		useGameResume().clearGameSnapshot()

		const {preferences, resetPreferences} = useSpeedTapSettings()
		resetPreferences()
		preferences.showCountdown = false
		preferences.showConfetti = false
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	function mountSpeedTap(): VueWrapper {
		const router = createAppRouter(true)
		mountedWrapper = mount(SpeedTap, {
			props: {gameId: 'speed-tap'},
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('counts distinct multi-touch pointers once each and ignores duplicate pointerIds', async() => {
		const wrapper = mountSpeedTap()
		await wrapper.get('button.start-action').trigger('click')

		const tapTarget = wrapper.get('button.tap-target')
		await tapTarget.trigger('pointerdown', {pointerId: 1, clientX: 120, clientY: 180})
		await tapTarget.trigger('pointerdown', {pointerId: 1, clientX: 120, clientY: 180})
		await tapTarget.trigger('pointerdown', {pointerId: 2, clientX: 160, clientY: 200})

		expect(wrapper.get('.round-score').text()).toBe('2')

		await tapTarget.trigger('pointerup', {pointerId: 1})
		await tapTarget.trigger('pointerdown', {pointerId: 1, clientX: 120, clientY: 180})
		expect(wrapper.get('.round-score').text()).toBe('3')
	})

	it('respects allowScreenWideTap when tapping outside the circular target', async() => {
		const {preferences} = useSpeedTapSettings()
		preferences.allowScreenWideTap = false

		const wrapper = mountSpeedTap()
		await wrapper.get('button.start-action').trigger('click')

		await wrapper.get('.play-arena').trigger('pointerdown', {pointerId: 1, clientX: 20, clientY: 20})
		expect(wrapper.get('.round-score').text()).toBe('0')

		preferences.allowScreenWideTap = true
		await wrapper.get('.play-arena').trigger('pointerdown', {pointerId: 2, clientX: 20, clientY: 20})
		expect(wrapper.get('.round-score').text()).toBe('1')
	})

	it('runs the 3-2-1 countdown phase and saves new high scores when a round finishes', async() => {
		const {preferences} = useSpeedTapSettings()
		preferences.showCountdown = true
		preferences.durationSeconds = 5

		const wrapper = mountSpeedTap()
		await wrapper.get('button.start-action').trigger('click')
		expect(wrapper.get('.countdown-digit').text()).toBe('3')

		// Establish baseline frame and step through 3 -> 2 -> 1 -> playing
		animationFrames.advanceFrame(1000)
		const stepMilliseconds = Math.ceil(COUNTDOWN_STEP_SECONDS * 1000)
		for(let tick = 1; tick <= 25; tick += 1) {
			animationFrames.advanceFrame(1000 + tick * 100)
			if(1000 + tick * 100 >= 1000 + stepMilliseconds * 3 + 100) {
				break
			}
		}
		await wrapper.vm.$nextTick()

		const tapTarget = wrapper.get('button.tap-target')
		await tapTarget.trigger('pointerdown', {pointerId: 1, clientX: 100, clientY: 100})
		await tapTarget.trigger('pointerup', {pointerId: 1})
		await tapTarget.trigger('pointerdown', {pointerId: 1, clientX: 100, clientY: 100})
		expect(wrapper.get('.round-score').text()).toBe('2')

		// Advance 5.1s across frames (clamped at 0.1s per frame) to finish the round
		const lastTimestamp = 1000 + 25 * 100
		for(let frame = 1; frame <= 55; frame += 1) {
			animationFrames.advanceFrame(lastTimestamp + frame * 100)
		}
		await wrapper.vm.$nextTick()

		expect(wrapper.get('.final-score').text()).toBe('2')
		expect(wrapper.get('.status-pill').text()).toBe('New Record!')
		expect(wrapper.get('.best-score-pill').text()).toContain('2')
	})
})
