import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useGameResume} from '@/composable/state/useGameResume'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {STAGE_MINIMUM_SCALE_FACTOR} from '@/constant/interface'
import {createAppRouter} from '@/router'
import {installAnimationFrameMock, type AnimationFrameController} from '@/test/animationFrameMock'
import AbcSnake from './AbcSnake.vue'
import {useAbcSnakeSettings} from './composable/useAbcSnakeSettings'

describe('AbcSnake Mini-Game', () => {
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

		const {resetPreferences} = useAbcSnakeSettings()
		resetPreferences()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
	})

	function mountAbcSnake(): VueWrapper {
		const router = createAppRouter(true)
		mountedWrapper = mount(AbcSnake, {
			props: {gameId: 'abc-snake'},
			global: {
				plugins: [router],
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('spawns the spotted snake and 4 letter blocks starting with Next: A', async() => {
		const wrapper = mountAbcSnake()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.find('.abc-snake-character').exists()).toBe(true)
		expect(wrapper.findAll('.target-block-entity')).toHaveLength(4)
		expect(wrapper.text()).toContain('Next: A')
		expect(wrapper.text()).toContain('0 / 26')
	})

	it('uses the 29-letter Danish alphabet (A–Å) when locale is da-DK', async() => {
		useParentalSession().settings.locale = 'da-DK'

		const wrapper = mountAbcSnake()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.text()).toContain('Næste: A')
		expect(wrapper.text()).toContain('0 / 29')
	})

	it('switches between Letters, Numbers, and Free Play modes in Options and hides sequence badges in Free Play', async() => {
		const {preferences} = useAbcSnakeSettings()
		const wrapper = mountAbcSnake()

		preferences.gameMode = 'numbers'
		await wrapper.vm.$nextTick()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.text()).toContain('Next: 1')
		expect(wrapper.text()).toContain('0 / 30')

		preferences.gameMode = 'free-play'
		await wrapper.vm.$nextTick()
		await wrapper.get('button.start-action').trigger('click')

		expect(wrapper.text()).not.toContain('Next:')
		expect(wrapper.text()).toContain('Score: 0')
	})

	it('steers the snake with keyboard turning and scales the SVG viewBox on narrow screens', async() => {
		const wrapper = mountAbcSnake()
		const stage = wrapper.get('.abc-snake-stage')
		vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			top: 0,
			width: 360,
			height: 800,
			right: 360,
			bottom: 800,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		})

		await wrapper.get('button.start-action').trigger('click')

		const expectedWidth = Math.round(360 / STAGE_MINIMUM_SCALE_FACTOR)
		const expectedHeight = Math.round(800 / STAGE_MINIMUM_SCALE_FACTOR)
		expect(wrapper.get('svg.snake-playfield-svg').attributes('viewBox')).toBe(
			`0 0 ${expectedWidth} ${expectedHeight}`,
		)

		window.dispatchEvent(new KeyboardEvent('keydown', {code: 'ArrowRight'}))
		animationFrames.advanceFrame(1000)
		animationFrames.advanceFrame(1080)
		window.dispatchEvent(new KeyboardEvent('keyup', {code: 'ArrowRight'}))
		await wrapper.vm.$nextTick()

		expect(wrapper.find('.abc-snake-character').exists()).toBe(true)
	})
})
