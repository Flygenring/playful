import type {VueWrapper} from '@vue/test-utils'

/**
 * Parses and solves an arithmetic challenge prompt rendered by `ParentalGate`
 * (for example, `"What is 9 + 6?"` or `"Hvad er 12 - 5?"`).
 */
export function solveParentalChallengePrompt(promptText: string): number {
	const match = /(\d+)\s*([+-])\s*(\d+)\?/.exec(promptText)
	if(!match) {
		throw new Error(`Unexpected parental challenge prompt format: ${promptText}`)
	}

	const firstOperand = Number.parseInt(match.at(1) ?? '0', 10)
	const operator = match.at(2)
	const secondOperand = Number.parseInt(match.at(3) ?? '0', 10)

	return operator === '+' ? firstOperand + secondOperand : firstOperand - secondOperand
}

/**
 * Reads the currently rendered `ParentalGate` challenge prompt inside `wrapper`,
 * fills the answer input, and submits the challenge form.
 */
export async function submitSolvedParentalChallenge(wrapper: VueWrapper): Promise<void> {
	const promptText = wrapper.get('.challenge-prompt').text()
	const expectedAnswer = solveParentalChallengePrompt(promptText)

	await wrapper.get('#parental-challenge-input').setValue(String(expectedAnswer))
	await wrapper.get('form.challenge-section').trigger('submit')
}
