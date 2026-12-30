import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {SECONDS_PER_MINUTE} from '@/constant/time.ts'
import {useParentalSession} from './useParentalSession.ts'

describe('useParentalSession', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date('2026-06-01T10:00:00Z'))
		localStorage.clear()
		const session = useParentalSession()
		session.settings.cooldownDurationMinutes = 5
		session.updateSessionLimitMinutes(2)
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('counts down active playtime and triggers cooldown lock at zero', () => {
		const session = useParentalSession()

		expect(session.remainingPlaySeconds.value).toBe(2 * SECONDS_PER_MINUTE)
		expect(session.isCooldownActive.value).toBe(false)
		expect(session.isWarningZone.value).toBe(false)

		// Advance 90 seconds into warning zone (30s left <= 60s threshold)
		session.advanceActivePlaytime(90)
		expect(session.remainingPlaySeconds.value).toBe(30)
		expect(session.isWarningZone.value).toBe(true)

		// Exhaust remaining 30 seconds
		session.advanceActivePlaytime(30)
		expect(session.remainingPlaySeconds.value).toBe(0)
		expect(session.isCooldownActive.value).toBe(true)
		expect(session.cooldownRemainingSeconds.value).toBe(5 * SECONDS_PER_MINUTE)
	})

	it('automatically unlocks and resets playtime once cooldown duration elapses', () => {
		const session = useParentalSession()

		session.advanceActivePlaytime(2 * SECONDS_PER_MINUTE)
		expect(session.isCooldownActive.value).toBe(true)

		// Advance wall clock by 5 minutes
		vi.advanceTimersByTime(5 * SECONDS_PER_MINUTE * 1000)
		session.refreshCooldownClock()

		expect(session.isCooldownActive.value).toBe(false)
		expect(session.remainingPlaySeconds.value).toBe(2 * SECONDS_PER_MINUTE)
	})

	it('does not count down or trigger cooldown when sessionLimitMinutes is unlimited (0)', () => {
		const session = useParentalSession()
		session.updateSessionLimitMinutes(0)

		expect(session.hasTimeLimit.value).toBe(false)
		session.advanceActivePlaytime(600)

		expect(session.isCooldownActive.value).toBe(false)
		expect(session.remainingPlaySeconds.value).toBe(0)
	})
})
