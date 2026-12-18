import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { useParentalSession } from '@/composables/useParentalSession'
import { DEFAULT_PARENTAL_SETTINGS } from '@/constants/defaultSettings'
import { SECONDS_PER_MINUTE } from '@/constants/time'
import SettingsModalGeneral from './SettingsModalGeneral.vue'
import SettingsModalParental from './SettingsModalParental.vue'

describe('SettingsModalGeneral & SettingsModalParental', () => {
	beforeEach(() => {
		localStorage.clear()
		const session = useParentalSession()
		session.settings.isMuted = DEFAULT_PARENTAL_SETTINGS.isMuted
		session.settings.reducedMotion = DEFAULT_PARENTAL_SETTINGS.reducedMotion
		session.settings.cooldownDurationMinutes = DEFAULT_PARENTAL_SETTINGS.cooldownDurationMinutes
		session.updateSessionLimitMinutes(15)
	})

	it('toggles sound mute and gentle animations in SettingsModalGeneral', async () => {
		const session = useParentalSession()
		const wrapper = mount(SettingsModalGeneral)

		const muteButton = wrapper.find('button.toggle-button')
		expect(session.settings.isMuted).toBe(false)

		await muteButton.trigger('click')
		expect(session.settings.isMuted).toBe(true)

		const motionCheckbox = wrapper.find('input[type="checkbox"]')
		await motionCheckbox.setValue(true)
		expect(session.settings.reducedMotion).toBe(true)

		await wrapper.find('button.primary-button').trigger('click')
		expect(wrapper.emitted('closed')).toHaveLength(1)
	})

	it('updates session limits, hides remaining badge on unlimited, and resets active playtime', async () => {
		const session = useParentalSession()
		session.advanceActivePlaytime(120)
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE - 120)

		const wrapper = mount(SettingsModalParental)
		expect(wrapper.find('.session-status-badge').exists()).toBe(true)

		// Restart playtime timer restores full 15 minutes
		await wrapper.find('button.secondary-button').trigger('click')
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE)

		// Selecting 0 ("No Limit") disables time limit and hides the status badge
		const selects = wrapper.findAll('select.setting-select')
		const sessionLimitSelect = selects.at(0)!
		await sessionLimitSelect.setValue('0')

		expect(session.hasTimeLimit.value).toBe(false)
		expect(wrapper.find('.session-status-badge').exists()).toBe(false)
	})
})
