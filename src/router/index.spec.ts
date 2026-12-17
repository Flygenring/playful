import {describe, expect, it, vi} from 'vitest'
import {mount} from '@vue/test-utils'
import App from '@/App.vue'
import {createAppRouter} from './index'

describe('App Routing & Navigation', () => {
	it('renders HomeView by default and launches a game on click', async() => {
		const router = createAppRouter(true)
		router.push('/')
		await router.isReady()

		const wrapper = mount(App, {
			global: {
				plugins: [router],
			},
		})

		expect(wrapper.text()).toContain('Select a Game')

		const buttons = wrapper.findAll('button.game-card')
		expect(buttons.length).toBeGreaterThan(0)

		await buttons[0]!.trigger('click')
		await router.isReady()

		// Wait for lazy-loaded GameView
		await vi.dynamicImportSettled()

		expect(router.currentRoute.value.name).toBe('game')
		expect(wrapper.text()).toContain('Running: asteroid-dodger')
	})

	it('redirects unknown routes back to home', async() => {
		const router = createAppRouter(true)
		router.push('/non-existent-subpath')
		await router.isReady()

		expect(router.currentRoute.value.name).toBe('home')
	})
})
