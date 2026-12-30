import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {mount, type VueWrapper} from '@vue/test-utils'
import App from '@/App.vue'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import {ROUTE_NAMES} from './routes'
import router from './index'

describe('App Routing & Navigation', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
		settings.hiddenGameIds = new Array<string>()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
	})

	it('renders Home lobby by default with placeholder game tiles', async() => {
		await router.push('/')
		await router.isReady()

		mountedWrapper = mount(App, {
			global: {
				plugins: [router],
			},
		})
		const wrapper = mountedWrapper

		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.appTitle)

		const tiles = wrapper.findAll('button.game-tile-card')
		expect(tiles.length).toBe(4)
		expect(tiles.at(0)?.attributes('aria-label')).toContain('Speed Tap')
		expect(tiles.at(1)?.attributes('aria-label')).toContain('Pop It')
		expect(tiles.at(2)?.attributes('aria-label')).toContain('Star Racer')
		expect(tiles.at(3)?.attributes('aria-label')).toContain('ABC Snake')
	})

	it('redirects unknown routes back to home', async() => {
		await router.push('/non-existent-subpath')
		await router.isReady()

		expect(router.currentRoute.value.name).toBe(ROUTE_NAMES.home)
	})
})
