import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composable/session/useParentalSession'
import ProceduralBackdrop from './ProceduralBackdrop.vue'

describe('ProceduralBackdrop', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		const {settings} = useParentalSession()
		settings.reducedMotion = false
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
	})

	it('renders countryside trees and cows by default and switches to flags and pit tents in race-circuit mode', async() => {
		mountedWrapper = mount(ProceduralBackdrop, {
			props: {
				seed: 104,
				sceneryVariant: 'countryside',
				timeOfDay: 'day',
			},
		})

		expect(mountedWrapper.findComponent({name: 'SceneryTree'}).exists()).toBe(true)
		expect(mountedWrapper.findComponent({name: 'SceneryCow'}).exists()).toBe(true)
		expect(mountedWrapper.findComponent({name: 'SceneryRaceFlag'}).exists()).toBe(false)

		await mountedWrapper.setProps({sceneryVariant: 'race-circuit'})

		expect(mountedWrapper.findComponent({name: 'SceneryRaceFlag'}).exists()).toBe(true)
		expect(mountedWrapper.findComponent({name: 'SceneryPitTent'}).exists()).toBe(true)
		expect(mountedWrapper.findComponent({name: 'SceneryTree'}).exists()).toBe(false)
	})

	it('shows the sun during day and reveals the crescent moon and twinkling stars at night', async() => {
		mountedWrapper = mount(ProceduralBackdrop, {
			props: {
				seed: 42,
				timeOfDay: 'day',
			},
		})

		expect(mountedWrapper.get('.celestial-sun').attributes('style')).toContain('opacity: 1')
		expect(mountedWrapper.get('.celestial-moon').attributes('style')).toContain('opacity: 0')
		expect(mountedWrapper.get('.stars-layer').attributes('style')).toContain('opacity: 0')

		await mountedWrapper.setProps({timeOfDay: 'night'})

		expect(mountedWrapper.get('.celestial-sun').attributes('style')).toContain('opacity: 0')
		expect(mountedWrapper.get('.celestial-moon').attributes('style')).toContain('opacity: 1')
		expect(mountedWrapper.get('.stars-layer').attributes('style')).toContain('opacity: 0.95')
	})

	it('freezes parallax layer translation when reducedMotion is enabled', () => {
		useParentalSession().settings.reducedMotion = true

		mountedWrapper = mount(ProceduralBackdrop, {
			props: {
				seed: 77,
				scrollDistance: 450,
			},
		})

		const translatedGroups = mountedWrapper
			.findAll('svg > g[transform]')
			.map((node) => node.attributes('transform'))
		expect(translatedGroups).toEqual(
			Array.of('translate(0, 0)', 'translate(0, 0)', 'translate(0, 0)'),
		)
	})
})
