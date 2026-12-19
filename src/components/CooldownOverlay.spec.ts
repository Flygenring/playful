import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composables/useParentalSession.ts'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locales/en-GB'
import {SECONDS_PER_MINUTE} from '@/constants/time.ts'
import CooldownOverlay from './CooldownOverlay.vue'

function solveRenderedPrompt(promptText: string): number {
	const match = /(\d+)\s*([+-])\s*(\d+)\?/.exec(promptText)
	if(!match) {
		throw new Error(`Unexpected challenge prompt format: ${promptText}`)
	}

	const firstOperand = Number.parseInt(match.at(1) ?? '0', 10)
	const operator = match.at(2)
	const secondOperand = Number.parseInt(match.at(3) ?? '0', 10)

	return operator === '+' ? firstOperand + secondOperand : firstOperand - secondOperand
}

describe('CooldownOverlay', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date('2026-06-01T10:00:00Z'))
		localStorage.clear()
		const session = useParentalSession()
		session.settings.locale = 'en-GB'
		session.settings.cooldownDurationMinutes = 5
		session.settings.requireChallengeForCooldownOverride = true
		session.updateSessionLimitMinutes(1)
		session.advanceActivePlaytime(SECONDS_PER_MINUTE)
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.useRealTimers()
	})

	it('displays the remaining cooldown countdown and updates as wall-clock time passes', async() => {
		mountedWrapper = mount(CooldownOverlay)

		expect(mountedWrapper.find('.cooldown-title').text()).toBe(
			ENGLISH_BRITISH_DICTIONARY.parental.session.cooldown.title,
		)
		expect(mountedWrapper.find('.cooldown-timer').text()).toContain('05:00')

		await vi.advanceTimersByTimeAsync(30 * 1000)
		expect(mountedWrapper.find('.cooldown-timer').text()).toContain('04:30')
	})

	it('requires solving the ParentalGate challenge challenge when requireChallengeForCooldownOverride is true', async() => {
		const session = useParentalSession()
		mountedWrapper = mount(CooldownOverlay)

		await mountedWrapper.find('.override-trigger').trigger('click')
		expect(mountedWrapper.find('.parental-gate-overlay').exists()).toBe(true)

		const expectedAnswer = solveRenderedPrompt(mountedWrapper.find('.challenge-prompt').text())
		await mountedWrapper.find('#parental-challenge-input').setValue(String(expectedAnswer))
		await mountedWrapper.find('form.challenge-section').trigger('submit')

		expect(session.isCooldownActive.value).toBe(false)
		expect(session.remainingPlaySeconds.value).toBe(SECONDS_PER_MINUTE)
		expect(mountedWrapper.emitted('unlocked')).toHaveLength(1)
	})

	it('unlocks immediately without challenge when requireChallengeForCooldownOverride is false', async() => {
		const session = useParentalSession()
		session.settings.requireChallengeForCooldownOverride = false
		mountedWrapper = mount(CooldownOverlay)

		await mountedWrapper.find('.override-trigger').trigger('click')

		expect(mountedWrapper.find('.parental-gate-overlay').exists()).toBe(false)
		expect(session.isCooldownActive.value).toBe(false)
		expect(mountedWrapper.emitted('unlocked')).toHaveLength(1)
	})
})
