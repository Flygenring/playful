import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composable/useParentalSession'
import {DEFAULT_PARENTAL_SETTINGS} from '@/constant/defaultSettings'
import {SECONDS_PER_MINUTE} from '@/constant/time'
import ModalBase from './ModalBase.vue'
import Modal from './help/Modal.vue'
import ModalSettingsGeneral from './ModalSettingsGeneral.vue'
import ModalSettingsParental from './ModalSettingsParental.vue'

const trackedWrappers = new Array<VueWrapper>()

function trackWrapper<Wrapper extends VueWrapper>(wrapper: Wrapper): Wrapper {
	trackedWrappers.push(wrapper)
	return wrapper
}

afterEach(() => {
	while(trackedWrappers.length > 0) {
		trackedWrappers.pop()?.unmount()
	}
})

describe('ModalBase', () => {
	it('dismisses ModalBase on backdrop tap or Escape key when dismissible is enabled', async() => {
		const wrapper = trackWrapper(mount(ModalBase, {
			props: {title: 'Sample Dialog', closeAriaText: 'Close dialog'},
			slots: {default: '<p>Modal content</p>'},
		}))

		await wrapper.find('.modal-card').trigger('click')
		expect(wrapper.emitted('closed')).toBeUndefined()

		await wrapper.find('.modal-overlay').trigger('click')
		expect(wrapper.emitted('closed')).toHaveLength(1)

		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
		expect(wrapper.emitted('closed')).toHaveLength(2)

		await wrapper.find('button.dismiss-action').trigger('click')
		expect(wrapper.emitted('closed')).toHaveLength(3)
	})

	it('blocks backdrop tap and Escape key dismissal when dismissible is false', async() => {
		const wrapper = trackWrapper(mount(ModalBase, {
			props: {
				title: 'Locked Dialog',
				dismissible: false,
			},
			slots: {default: '<p>Locked content</p>'},
		}))

		await wrapper.find('.modal-overlay').trigger('click')
		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))

		expect(wrapper.emitted('closed')).toBeUndefined()
	})
})

describe('ModalSettingsGeneral & ModalSettingsParental', () => {
	beforeEach(() => {
		localStorage.clear()
		const session = useParentalSession()
		session.resetParentalSettings()
		session.settings.playerName = DEFAULT_PARENTAL_SETTINGS.playerName
		session.settings.isMuted = DEFAULT_PARENTAL_SETTINGS.isMuted
		session.settings.reducedMotion = DEFAULT_PARENTAL_SETTINGS.reducedMotion
		session.settings.cooldownDurationMinutes = DEFAULT_PARENTAL_SETTINGS.cooldownDurationMinutes
		session.settings.hiddenGameIds = new Array<string>()
		session.updateSessionLimitMinutes(15)
	})

	it('toggles sound mute and gentle animations in ModalSettingsGeneral', async() => {
		const session = useParentalSession()
		const wrapper = trackWrapper(mount(ModalSettingsGeneral))

		const muteButton = wrapper.find('button.action-trigger.variant-outline')
		expect(session.settings.isMuted).toBe(false)

		await muteButton.trigger('click')
		expect(session.settings.isMuted).toBe(true)

		const motionCheckbox = wrapper.find('input[type="checkbox"]')
		await motionCheckbox.setValue(true)
		expect(session.settings.reducedMotion).toBe(true)

		await wrapper.find('button.dismiss-action').trigger('click')
		expect(wrapper.emitted('closed')).toHaveLength(1)
	})

	it('updates session limits, hides remaining badge on unlimited, and resets active playtime', async() => {
		const session = useParentalSession()
		session.advanceActivePlaytime(120)
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE - 120)

		const wrapper = trackWrapper(mount(ModalSettingsParental))
		expect(wrapper.find('.session-status-badge').exists()).toBe(true)

		// Restart playtime timer restores full 15 minutes
		const secondaryActions = wrapper.findAll('button.action-trigger.variant-secondary')
		const restartTimerAction = secondaryActions.at(1)!
		await restartTimerAction.trigger('click')
		expect(session.remainingPlaySeconds.value).toBe(15 * SECONDS_PER_MINUTE)

		// Selecting 0 ("No Limit") disables time limit and hides the status badge
		const selects = wrapper.findAll('select.control-select')
		const sessionLimitSelect = selects.at(2)!
		await sessionLimitSelect.setValue('0')

		expect(session.hasTimeLimit.value).toBe(false)
		expect(wrapper.find('.session-status-badge').exists()).toBe(false)
	})

	it('resets all saved game scores silently from the footer action and disables the button after clearing', async() => {
		localStorage.setItem('playful.speedTap.highScore.5.v1', '42')
		localStorage.setItem('playful.speedTap.highScore.30.v1', '120')

		const wrapper = trackWrapper(mount(ModalSettingsParental))
		const resetScoresAction = wrapper.findAll('button.action-trigger.variant-secondary').at(0)!

		expect(resetScoresAction.text()).toBe('Reset Scores')
		await resetScoresAction.trigger('click')

		expect(localStorage.getItem('playful.speedTap.highScore.5.v1')).toBeNull()
		expect(localStorage.getItem('playful.speedTap.highScore.30.v1')).toBeNull()
		expect(resetScoresAction.text()).toBe('Scores Cleared')
		expect(resetScoresAction.attributes('disabled')).toBeDefined()
	})

	it('offers a Title Case suggestion when the entered player name differs from Title Case', async() => {
		const session = useParentalSession()
		const wrapper = trackWrapper(mount(ModalSettingsParental))
		const nameInput = wrapper.get('#parental-player-name-input')

		await nameInput.setValue('anna-marie')
		expect(session.settings.playerName).toBe('anna-marie')

		const suggestionAction = wrapper.get('button.title-case-action')
		expect(suggestionAction.text()).toContain('Anna-Marie')

		await suggestionAction.trigger('click')
		expect(session.settings.playerName).toBe('Anna-Marie')
		expect(wrapper.find('button.title-case-action').exists()).toBe(false)
	})

	it('closes when tapping the backdrop outside the card but stays open when tapping inside', async() => {
		const generalWrapper = trackWrapper(mount(ModalSettingsGeneral))
		await generalWrapper.find('.modal-card').trigger('click')
		expect(generalWrapper.emitted('closed')).toBeUndefined()

		await generalWrapper.find('.settings-overlay').trigger('click')
		expect(generalWrapper.emitted('closed')).toHaveLength(1)

		const parentalWrapper = trackWrapper(mount(ModalSettingsParental))
		await parentalWrapper.find('.modal-card').trigger('click')
		expect(parentalWrapper.emitted('closed')).toBeUndefined()

		await parentalWrapper.find('.settings-overlay').trigger('click')
		expect(parentalWrapper.emitted('closed')).toHaveLength(1)
	})

	it('closes when pressing the Escape key', async() => {
		const generalWrapper = trackWrapper(mount(ModalSettingsGeneral))
		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
		expect(generalWrapper.emitted('closed')).toHaveLength(1)

		const parentalWrapper = trackWrapper(mount(ModalSettingsParental))
		window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))
		expect(parentalWrapper.emitted('closed')).toHaveLength(1)
	})
})

describe('ModalSettingsParental language selector', () => {
	beforeEach(() => {
		localStorage.clear()
		const session = useParentalSession()
		session.resetParentalSettings()
		session.settings.locale = 'en-GB'
	})

	it('switches active locale to da-DK and updates parental modal copy immediately', async() => {
		const wrapper = trackWrapper(mount(ModalSettingsParental))
		const {settings} = useParentalSession()

		expect(wrapper.text()).toContain('Grown-Up Settings')

		const selects = wrapper.findAll('select.control-select')
		const languageSelect = selects.at(0)
		expect(languageSelect).toBeDefined()

		await languageSelect?.setValue('da-DK')

		expect(settings.locale).toBe('da-DK')
		expect(wrapper.text()).toContain('Voksenindstillinger')
		expect(wrapper.text()).toContain('Lydeffekter')
	})
})

describe('Modal', () => {
	beforeEach(() => {
		localStorage.clear()
		const session = useParentalSession()
		session.resetParentalSettings()
		session.settings.locale = 'en-GB'
		session.settings.hiddenGameIds = new Array<string>()
	})

	it('switches between About, Help, and Games tabs and previews Danish without mutating parental settings', async() => {
		const {settings} = useParentalSession()
		const wrapper = trackWrapper(mount(Modal))

		expect(wrapper.text()).toContain('About Playful')
		expect(wrapper.text()).toContain('How to Use Playful')
		expect(wrapper.text()).not.toContain('Add to Home Screen')

		const tabs = wrapper.findAll('button.help-tab')
		await tabs.at(1)?.trigger('click')
		expect(wrapper.text()).toContain('Add to Home Screen')
		expect(wrapper.text()).toContain('iPad & iPhone (Chrome & Safari)')

		await tabs.at(2)?.trigger('click')
		expect(wrapper.text()).toContain('Included Games')
		expect(wrapper.text()).toContain('Speed Tap')
		expect(wrapper.find('img.game-thumbnail-image').exists()).toBe(true)

		const gameSwitches = wrapper.findAll('button.lobby-visibility-switch')
		expect(gameSwitches).toHaveLength(3)
		expect(gameSwitches.at(0)?.attributes('aria-checked')).toBe('true')
		expect(gameSwitches.at(0)?.attributes('disabled')).toBeUndefined()

		await gameSwitches.at(0)?.trigger('click')
		expect(gameSwitches.at(0)?.attributes('aria-checked')).toBe('false')
		expect(gameSwitches.at(1)?.attributes('disabled')).toBeUndefined()

		// Restore visibility so subsequent assertions remain clean
		await gameSwitches.at(0)?.trigger('click')

		const localePills = wrapper.findAll('button.locale-pill')
		await localePills.at(1)?.trigger('click')

		expect(wrapper.text()).toContain('Om Playful')
		expect(wrapper.text()).toContain('Hurtigtryk')
		await tabs.at(1)?.trigger('click')
		expect(wrapper.text()).toContain('Føj til hjemmeskærm')
		expect(settings.locale).toBe('en-GB')
	})
})
