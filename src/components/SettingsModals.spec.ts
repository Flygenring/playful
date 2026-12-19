import {mount} from '@vue/test-utils'
import {beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composables/useParentalSession'
import {DEFAULT_PARENTAL_SETTINGS} from '@/constants/defaultSettings'
import {SECONDS_PER_MINUTE} from '@/constants/time'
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

	it('toggles sound mute and gentle animations in SettingsModalGeneral', async() => {
		const session = useParentalSession()
		const wrapper = mount(SettingsModalGeneral)

		const muteButton = wrapper.find('button.toggle-action')
		expect(session.settings.isMuted).toBe(false)

		await muteButton.trigger('click')
		expect(session.settings.isMuted).toBe(true)

		const motionCheckbox = wrapper.find('input[type="checkbox"]')
		await motionCheckbox.setValue(true)
		expect(session.settings.reducedMotion).toBe(true)

		await wrapper.find('button.primary-action').trigger('click')
		expect(wrapper.emitted('closed')).toHaveLength(1)
	})

	it('updates session limits, hides remaining badge on unlimited, and resets active playtime', async() => {
		const session = useParentalSession()
		session.advanceActivePlaytime(120)
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE - 120)

		const wrapper = mount(SettingsModalParental)
		expect(wrapper.find('.session-status-badge').exists()).toBe(true)

		// Restart playtime timer restores full 15 minutes
		await wrapper.find('button.secondary-action').trigger('click')
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE)

		// Selecting 0 ("No Limit") disables time limit and hides the status badge
		const selects = wrapper.findAll('select.setting-select')
		const sessionLimitSelect = selects.at(1)!
		await sessionLimitSelect.setValue('0')

		expect(session.hasTimeLimit.value).toBe(false)
		expect(wrapper.find('.session-status-badge').exists()).toBe(false)
	})

	it('closes when tapping the backdrop outside the card but stays open when tapping inside', async() => {
		const generalWrapper = mount(SettingsModalGeneral)
		await generalWrapper.find('.settings-card').trigger('click')
		expect(generalWrapper.emitted('closed')).toBeUndefined()

		await generalWrapper.find('.settings-overlay').trigger('click')
		expect(generalWrapper.emitted('closed')).toHaveLength(1)

		const parentalWrapper = mount(SettingsModalParental)
		await parentalWrapper.find('.settings-card').trigger('click')
		expect(parentalWrapper.emitted('closed')).toBeUndefined()

		await parentalWrapper.find('.settings-overlay').trigger('click')
		expect(parentalWrapper.emitted('closed')).toHaveLength(1)
	})

	it('closes when pressing the Escape key', async() => {
		const generalWrapper = mount(SettingsModalGeneral)
		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
		expect(generalWrapper.emitted('closed')).toHaveLength(1)
		generalWrapper.unmount()

		const parentalWrapper = mount(SettingsModalParental)
		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
		expect(parentalWrapper.emitted('closed')).toHaveLength(1)
		parentalWrapper.unmount()
	})
})

describe('SettingsModalParental language selector', () => {
	beforeEach(() => {
		localStorage.clear()
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
	})

	it('switches active locale to da-DK and updates parental modal copy immediately', async() => {
		const wrapper = mount(SettingsModalParental)
		const {settings} = useParentalSession()

		expect(wrapper.text()).toContain('Grown-Up Settings')

		const selects = wrapper.findAll('select.setting-select')
		const languageSelect = selects.at(0)
		expect(languageSelect).toBeDefined()

		await languageSelect?.setValue('da-DK')

		expect(settings.locale).toBe('da-DK')
		expect(wrapper.text()).toContain('Voksenindstillinger')
		expect(wrapper.text()).toContain('Lydeffekter')
	})
})
