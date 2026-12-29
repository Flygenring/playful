import {beforeEach, describe, expect, it} from 'vitest'
import {
	DEFAULT_PARENTAL_SETTINGS,
	NIGHT_END_TIME,
	NIGHT_START_TIME,
	STORAGE_KEY_PARENTAL_SETTINGS,
	STORAGE_KEY_SESSION_STATE,
} from '@/constant/defaultSettings'
import {
	loadParentalSettings,
	loadPersistedSessionState,
	persistParentalSettings,
	persistSessionState,
} from './storageParental'

describe('storageParental engine', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('sanitises invalid stored settings and falls back cleanly for corrupt values', () => {
		localStorage.setItem(
			STORAGE_KEY_PARENTAL_SETTINGS,
			JSON.stringify({
				locale: 'fr-FR',
				playerName: '  Maya  ',
				backdropTheme: 'invalid-sky',
				hiddenGameIds: Array.of<unknown>('pop-it', 'pop-it', 42),
				isMuted: true,
				sessionLimitMinutes: 'not-a-number',
				nightStartTime: '25:99',
				nightEndTime: '06:30',
			}),
		)

		const loaded = loadParentalSettings()
		expect(loaded.locale).toBe('en-GB')
		expect(loaded.playerName).toBe('Maya')
		expect(loaded.backdropTheme).toBe(DEFAULT_PARENTAL_SETTINGS.backdropTheme)
		expect(loaded.hiddenGameIds).toEqual(Array.of('pop-it'))
		expect(loaded.isMuted).toBe(true)
		expect(loaded.sessionLimitMinutes).toBe(DEFAULT_PARENTAL_SETTINGS.sessionLimitMinutes)
		expect(loaded.nightStartTime).toBe(NIGHT_START_TIME)
		expect(loaded.nightEndTime).toBe('06:30')
	})

	it('persists parental settings and updates document language', () => {
		const updated = {
			...DEFAULT_PARENTAL_SETTINGS,
			locale: 'da-DK' as const,
			playerName: 'Freja',
		}

		persistParentalSettings(updated)

		expect(document.documentElement.lang).toBe('da-DK')
		expect(loadParentalSettings().playerName).toBe('Freja')
	})

	it('loads and clamps persisted session state with safe defaults', () => {
		expect(loadPersistedSessionState(900)).toEqual({
			remainingPlaySeconds: 900,
			cooldownEndsAtTimestamp: null,
		})

		localStorage.setItem(
			STORAGE_KEY_SESSION_STATE,
			JSON.stringify({remainingPlaySeconds: -50, cooldownEndsAtTimestamp: 1700000000000}),
		)
		expect(loadPersistedSessionState(900)).toEqual({
			remainingPlaySeconds: 0,
			cooldownEndsAtTimestamp: 1700000000000,
		})

		persistSessionState({remainingPlaySeconds: 420, cooldownEndsAtTimestamp: null})
		expect(loadPersistedSessionState(900)).toEqual({
			remainingPlaySeconds: 420,
			cooldownEndsAtTimestamp: null,
		})
	})

	it('restores default nightEndTime when stored nightEndTime is malformed', () => {
		localStorage.setItem(
			STORAGE_KEY_PARENTAL_SETTINGS,
			JSON.stringify({nightEndTime: 'invalid'}),
		)
		expect(loadParentalSettings().nightEndTime).toBe(NIGHT_END_TIME)
	})
})
