import {mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import {submitSolvedParentalChallenge} from '@/test/parentalChallengeHelper'
import NightGuard from './NightGuard.vue'

describe('NightGuard', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 5, 1, 21, 0, 0))
		localStorage.clear()
		const session = useParentalSession()
		session.resetParentalSettings()
		session.settings.locale = 'en-GB'
		session.settings.nightRestrictionEnabled = true
		session.settings.nightStartTime = '19:30'
		session.settings.nightEndTime = '07:00'
		session.settings.requireChallengeForCooldownOverride = true
		session.refreshCooldownClock()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.useRealTimers()
	})

	it('renders bedtime lock messaging with morning opening time and requires ParentalGate when enabled', async() => {
		const session = useParentalSession()
		expect(session.isNightRestricted.value).toBe(true)

		mountedWrapper = mount(NightGuard)
		expect(mountedWrapper.find('.night-title').text()).toBe(
			ENGLISH_BRITISH_DICTIONARY.parental.session.night.title,
		)
		expect(mountedWrapper.find('.night-schedule-badge').text()).toContain('07:00')

		await mountedWrapper.find('button.action-trigger').trigger('click')
		expect(mountedWrapper.find('.parental-gate-overlay').exists()).toBe(true)

		await submitSolvedParentalChallenge(mountedWrapper)

		expect(session.isNightRestricted.value).toBe(false)
	})

	it('unlocks bedtime restriction immediately when requireChallengeForCooldownOverride is false', async() => {
		const session = useParentalSession()
		session.settings.requireChallengeForCooldownOverride = false

		mountedWrapper = mount(NightGuard)
		await mountedWrapper.find('button.action-trigger').trigger('click')

		expect(mountedWrapper.find('.parental-gate-overlay').exists()).toBe(false)
		expect(session.isNightRestricted.value).toBe(false)
	})
})
