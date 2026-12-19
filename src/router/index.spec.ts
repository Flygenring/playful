import {beforeEach, describe, expect, it} from 'vitest'
import {mount} from '@vue/test-utils'
import App from '@/App.vue'
import {useParentalSession} from '@/composables/useParentalSession'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locales/en-GB'
import {ROUTE_NAMES} from './routes'
import router from './index'

describe('App Routing & Navigation', () => {
	beforeEach(() => {
		useParentalSession().settings.locale = 'en-GB'
	})

	it('renders Home lobby by default with placeholder game tiles', async() => {
		await router.push('/')
		await router.isReady()

		const wrapper = mount(App, {
			global: {
				plugins: [router],
			},
		})

		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.appTitle)

		const tiles = wrapper.findAll('button.game-tile-card')
		expect(tiles.length).toBe(1)
		expect(tiles.at(0)?.text()).toContain('Speed Tap')
	})

	it('redirects unknown routes back to home', async() => {
		await router.push('/non-existent-subpath')
		await router.isReady()

		expect(router.currentRoute.value.name).toBe(ROUTE_NAMES.home)
	})
})
