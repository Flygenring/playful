import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locales/en-GB'
import ParentalGate from './ParentalGate.vue'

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

describe('ParentalGate', () => {
	it('emits unlocked when the arithmetic challenge is answered correctly', async() => {
		const wrapper = mount(ParentalGate)
		const promptLabel = wrapper.find('.arithmetic-prompt').text()
		const expectedAnswer = solveRenderedPrompt(promptLabel)

		await wrapper.find('#parental-arithmetic-input').setValue(String(expectedAnswer))
		await wrapper.find('form.arithmetic-section').trigger('submit')

		expect(wrapper.emitted('unlocked')).toHaveLength(1)
		expect(wrapper.find('.feedback-error').exists()).toBe(false)
	})

	it('shows error feedback and resets input when the answer is incorrect', async() => {
		const wrapper = mount(ParentalGate)
		const promptLabel = wrapper.find('.arithmetic-prompt').text()
		const expectedAnswer = solveRenderedPrompt(promptLabel)

		await wrapper.find('#parental-arithmetic-input').setValue(String(expectedAnswer + 5))
		await wrapper.find('form.arithmetic-section').trigger('submit')

		expect(wrapper.emitted('unlocked')).toBeUndefined()
		expect(wrapper.find('.feedback-error').text()).toBe(
			ENGLISH_BRITISH_DICTIONARY.parental.gate.arithmetic.incorrectAnswer,
		)
		expect((wrapper.find('#parental-arithmetic-input').element as HTMLInputElement).value).toBe('')
	})

	it('emits cancelled when the back button is clicked', async() => {
		const wrapper = mount(ParentalGate)

		await wrapper.find('button.cancel-button').trigger('click')

		expect(wrapper.emitted('cancelled')).toHaveLength(1)
	})
})
