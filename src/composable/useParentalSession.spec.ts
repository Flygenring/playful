import {nextTick} from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {STORAGE_KEY_PARENTAL_SETTINGS} from '@/constant/defaultSettings'
import {SECONDS_PER_MINUTE} from '@/constant/time'
import {formatDurationSeconds} from '@/engine/timeWindow'
import {useParentalSession} from './useParentalSession'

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

	it('formats durations cleanly as MM:SS', () => {
		expect(formatDurationSeconds(125)).toBe('02:05')
		expect(formatDurationSeconds(0)).toBe('00:00')
	})

	it('does not count down or trigger cooldown when sessionLimitMinutes is unlimited (0)', () => {
		const session = useParentalSession()
		session.updateSessionLimitMinutes(0)

		expect(session.hasTimeLimit.value).toBe(false)
		session.advanceActivePlaytime(600)

		expect(session.isCooldownActive.value).toBe(false)
		expect(session.remainingPlaySeconds.value).toBe(0)
	})

	it('persists updated settings to localStorage and handles corrupted storage gracefully', async() => {
		const session = useParentalSession()
		session.settings.isMuted = true
		session.settings.cooldownDurationMinutes = 15
		await nextTick()

		const storedRaw = localStorage.getItem(STORAGE_KEY_PARENTAL_SETTINGS)
		expect(storedRaw).not.toBeNull()
		expect(JSON.parse(storedRaw ?? '{}')).toMatchObject({
			isMuted: true,
			cooldownDurationMinutes: 15,
		})

		// Simulate malformed JSON in localStorage without throwing on subsequent updates
		localStorage.setItem(STORAGE_KEY_PARENTAL_SETTINGS, '{corrupted-json')
		expect(() => {
			session.updateSessionLimitMinutes(10)
		}).not.toThrow()
	})
})
