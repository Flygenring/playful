import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composable/useParentalSession'
import {PARENTAL_HOLD_DURATION_MILLISECONDS} from '@/constant/interface'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import SettingsGear from './SettingsGear.vue'

describe('SettingsGear', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		vi.useFakeTimers()
		localStorage.clear()
		useParentalSession().settings.locale = 'en-GB'
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.useRealTimers()
		vi.restoreAllMocks()
	})

	function mountTrigger() {
		mountedWrapper = mount(SettingsGear, {
			global: {
				stubs: {
					Teleport: true,
				},
			},
		})
		return mountedWrapper
	}

	it('opens General Settings on a quick primary pointer tap', async() => {
		const wrapper = mountTrigger()
		const trigger = wrapper.get('button.gear-trigger-action')

		await trigger.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		vi.advanceTimersByTime(250)
		await trigger.trigger('pointerup', {isPrimary: true, pointerId: 1})

		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.user.settings.title)
		expect(wrapper.text()).not.toContain(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)
	})

	it('opens Parental Gate after holding for 5 seconds and unlocks Parental Settings', async() => {
		const wrapper = mountTrigger()
		const trigger = wrapper.get('button.gear-trigger-action')

		await trigger.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)

		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)

		// Solve the parental challenge presented in the gate
		const promptText = wrapper.get('.challenge-prompt').text()
		const match = /(\d+)\s*([+-])\s*(\d+)\?/.exec(promptText)
		expect(match).not.toBeNull()

		const leftOperand = Number(match?.at(1))
		const operator = match?.at(2)
		const rightOperand = Number(match?.at(3))
		const expectedAnswer = operator === '+' ? leftOperand + rightOperand : leftOperand - rightOperand

		await wrapper.get('#parental-challenge-input').setValue(String(expectedAnswer))
		await wrapper.get('form.challenge-section').trigger('submit.prevent')

		expect(wrapper.text()).not.toContain(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)
		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.parental.settings.title)
	})

	it('cancels the parental hold timer cleanly when pointer is cancelled', async() => {
		const wrapper = mountTrigger()
		const trigger = wrapper.get('button.gear-trigger-action')

		await trigger.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS - 500)
		await trigger.trigger('pointercancel', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(1000)

		expect(wrapper.text()).not.toContain(ENGLISH_BRITISH_DICTIONARY.parental.gate.title)
		expect(wrapper.text()).not.toContain(ENGLISH_BRITISH_DICTIONARY.user.settings.title)
	})

	it('opens General Settings via keyboard Enter key', async() => {
		const wrapper = mountTrigger()
		const trigger = wrapper.get('button.gear-trigger-action')

		await trigger.trigger('keydown.enter')

		expect(wrapper.text()).toContain(ENGLISH_BRITISH_DICTIONARY.user.settings.title)
	})
})
