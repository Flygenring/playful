import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {PARENTAL_HOLD_DURATION_MILLISECONDS} from '@/constants/interface'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locales/en-GB'
import {createAppRouter} from '@/router'
import Home from './Home.vue'

function solveRenderedPrompt(promptText: string): number {
	const match = /What is (\d+) ([+-]) (\d+)\?/.exec(promptText)
	if(!match) {
		throw new Error(`Unexpected arithmetic prompt format: ${promptText}`)
	}

	const firstOperand = Number.parseInt(match.at(1) ?? '0', 10)
	const operator = match.at(2)
	const secondOperand = Number.parseInt(match.at(3) ?? '0', 10)

	return operator === '+' ? firstOperand + secondOperand : firstOperand - secondOperand
}

describe('Home Lobby Settings Trigger', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.useRealTimers()
	})

	async function mountLobbyView(): Promise<VueWrapper> {
		const router = createAppRouter(true)
		await router.push('/')
		await router.isReady()

		mountedWrapper = mount(Home, {
			global: {
				plugins: [router],
			},
		})
		return mountedWrapper
	}

	it('opens GeneralSettingsModal on a quick tap of the gear button', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-button')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		vi.advanceTimersByTime(PARENTAL_HOLD_DURATION_MILLISECONDS - 500)
		await gearButton.trigger('pointerup', {isPrimary: true, pointerId: 1})

		const dialog = wrapper.find('[role="dialog"]')
		expect(dialog.exists()).toBe(true)
		expect(dialog.attributes('aria-label')).toBe(ENGLISH_BRITISH_DICTIONARY.generalSettings.title)
	})

	it('opens ParentalGate after holding the gear button for 5 seconds and unlocks ParentalSettingsModal', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-button')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)

		const gateDialog = wrapper.find('[role="dialog"]')
		expect(gateDialog.exists()).toBe(true)
		expect(gateDialog.attributes('aria-label')).toBe(ENGLISH_BRITISH_DICTIONARY.parentalGate.title)

		// Releasing the pointer after the gate opens should not open GeneralSettingsModal
		await gearButton.trigger('pointerup', {isPrimary: true, pointerId: 1})
		expect(wrapper.findAll('[role="dialog"]')).toHaveLength(1)

		// Solve the arithmetic challenge to unlock ParentalSettingsModal
		const expectedAnswer = solveRenderedPrompt(wrapper.find('.arithmetic-prompt').text())
		await wrapper.find('#parental-arithmetic-input').setValue(String(expectedAnswer))
		await wrapper.find('form.arithmetic-section').trigger('submit')

		const settingsDialog = wrapper.find('[role="dialog"]')
		expect(settingsDialog.attributes('aria-label')).toBe(
			ENGLISH_BRITISH_DICTIONARY.parentalSettings.title,
		)
	})

	it('cancels the parental hold timer if the pointer interaction is cancelled', async() => {
		const wrapper = await mountLobbyView()
		const gearButton = wrapper.find('button.gear-trigger-button')

		await gearButton.trigger('pointerdown', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS / 2)
		await gearButton.trigger('pointercancel', {isPrimary: true, pointerId: 1})
		await vi.advanceTimersByTimeAsync(PARENTAL_HOLD_DURATION_MILLISECONDS)

		expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
	})
})
