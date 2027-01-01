import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import TabTechnical from './TabTechnical.vue'

describe('TabTechnical, CacheInspector & StorageInspector', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		localStorage.clear()
		localStorage.setItem('playful.demo.v1', JSON.stringify({level: 3}))
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
	})

	it('toggles CacheInspector and StorageInspector panels and unlocks reset actions', async() => {
		mountedWrapper = mount(TabTechnical, {
			props: {
				copy: ENGLISH_BRITISH_DICTIONARY.views.help,
				isTechnicalUnlocked: false,
			},
		})
		await flushPromises()

		// Toggle CacheInspector
		const outlineButtons = mountedWrapper.findAll('button.action-trigger.variant-outline')
		await outlineButtons.at(0)?.trigger('click')
		expect(mountedWrapper.find('.cache-details-panel').exists()).toBe(true)

		// Toggle StorageInspector and inspect stored JSON
		const storageToggle = mountedWrapper.get('.storage-header-row button.action-trigger')
		await storageToggle.trigger('click')
		expect(mountedWrapper.find('.storage-entry-key').text()).toBe('playful.demo.v1')
		expect(mountedWrapper.find('.storage-entry-json').text()).toContain('"level": 3')

		// Emits requestUnlockTechnical while locked, and clears localStorage once unlocked
		await outlineButtons.at(1)?.trigger('click')
		expect(mountedWrapper.emitted('requestUnlockTechnical')).toHaveLength(1)

		await mountedWrapper.setProps({isTechnicalUnlocked: true})
		const resetButtons = mountedWrapper.findAll('.reset-actions-row button.action-trigger')
		await resetButtons.at(2)?.trigger('click')
		expect(localStorage.getItem('playful.demo.v1')).toBeNull()
	})
})
