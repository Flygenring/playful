import {mount} from '@vue/test-utils'
import {beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import {solveParentalChallengePrompt, submitSolvedParentalChallenge} from '@/test/parentalChallengeHelper'
import ParentalGate from './ParentalGate.vue'

describe('ParentalGate', () => {
	beforeEach(() => {
		useParentalSession().settings.locale = 'en-GB'
	})

	it('emits unlocked when the challenge is answered correctly', async() => {
		const wrapper = mount(ParentalGate)
		await submitSolvedParentalChallenge(wrapper)

		expect(wrapper.emitted('unlocked')).toHaveLength(1)
		expect(wrapper.find('.feedback-error').exists()).toBe(false)
	})

	it('shows error feedback and resets input when the answer is incorrect', async() => {
		const wrapper = mount(ParentalGate)
		const promptLabel = wrapper.find('.challenge-prompt').text()
		const expectedAnswer = solveParentalChallengePrompt(promptLabel)

		await wrapper.find('#parental-challenge-input').setValue(String(expectedAnswer + 5))
		await wrapper.find('form.challenge-section').trigger('submit')

		expect(wrapper.emitted('unlocked')).toBeUndefined()
		expect(wrapper.find('.feedback-error').text()).toBe(
			ENGLISH_BRITISH_DICTIONARY.parental.gate.challenge.incorrectAnswer,
		)
		expect((wrapper.find('#parental-challenge-input').element as HTMLInputElement).value).toBe('')
	})

	it('emits cancelled when the back button is clicked', async() => {
		const wrapper = mount(ParentalGate)

		await wrapper.find('button.action-trigger.variant-secondary').trigger('click')

		expect(wrapper.emitted('cancelled')).toHaveLength(1)
	})
})
