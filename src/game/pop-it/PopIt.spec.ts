import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createAppRouter} from '@/router'
import {useParentalSession} from '@/composable/useParentalSession'
import {useGameResume} from '@/composable/useGameResume'
import {usePopItSettings} from './composable/usePopItSettings'
import {computeTargetActiveBalloons} from './engine/balloonSpawner'
import PopIt from './PopIt.vue'

describe('PopIt Mini-Game', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		localStorage.clear()
		const parentalSession = useParentalSession()
		parentalSession.resetParentalSettings()
		parentalSession.settings.locale = 'en-GB'
		parentalSession.settings.isMuted = true
		parentalSession.settings.reducedMotion = true

		useGameResume().clearGameSnapshot()

		const {preferences, resetPreferences} = usePopItSettings()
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

	function mountPopIt(): VueWrapper {
		const router = createAppRouter(true)
		mountedWrapper = mount(PopIt, {
			props: {gameId: 'pop-it'},
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('maintains min(level + 3, (15 * level) - 1) active balloons on start', async() => {
		expect(computeTargetActiveBalloons(1)).toBe(4)
		expect(computeTargetActiveBalloons(2)).toBe(5)
		expect(computeTargetActiveBalloons(10)).toBe(13)

		const wrapper = mountPopIt()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.findAll('.balloon-entity')).toHaveLength(4)
		expect(wrapper.text()).toContain('0 / 15')
	})

	it('pops a balloon on tap, increments progress and score, and replenishes active balloons', async() => {
		const wrapper = mountPopIt()
		const stage = wrapper.get('.pop-it-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 1024,
			height: 768,
			right: 1024,
			bottom: 768,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')

		const firstBalloon = wrapper.get('.balloon-entity').element as HTMLElement
		const radius = Number.parseFloat(firstBalloon.style.width) / 2
		const coordinates = firstBalloon.style.transform
			.replace('translate3d(', '')
			.split(',')
			.map((part) => Number.parseFloat(part))

		const centerX = (coordinates[0] ?? 0) + radius
		const centerY = (coordinates[1] ?? 0) + radius

		const pointerDownEvent = new Event('pointerdown', {bubbles: true, cancelable: true}) as PointerEvent
		Object.defineProperties(pointerDownEvent, {
			pointerId: {value: 1},
			clientX: {value: centerX},
			clientY: {value: centerY},
		})
		stage.element.dispatchEvent(pointerDownEvent)
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('1 / 15')
		expect(wrapper.findAll('.balloon-entity')).toHaveLength(4)
	})
})
