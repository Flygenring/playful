import {nextTick} from 'vue'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {
	DEFAULT_PARENTAL_SETTINGS,
	STORAGE_KEY_PARENTAL_SETTINGS,
} from '@/constant/defaultSettings.ts'
import {useParentalSettings} from './useParentalSettings.ts'

describe('useParentalSettings', () => {
	beforeEach(() => {
		localStorage.clear()
		useParentalSettings().resetParentalSettings()
	})

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('persists reactive setting mutations to localStorage and updates document language', async() => {
		const {settings} = useParentalSettings()

		settings.playerName = 'Astrid'
		settings.locale = 'da-DK'
		settings.isMuted = true
		settings.cooldownDurationMinutes = 15
		await nextTick()

		expect(document.documentElement.lang).toBe('da-DK')

		const storedRaw = localStorage.getItem(STORAGE_KEY_PARENTAL_SETTINGS)
		expect(storedRaw).not.toBeNull()
		expect(JSON.parse(storedRaw ?? '{}')).toMatchObject({
			playerName: 'Astrid',
			locale: 'da-DK',
			isMuted: true,
			cooldownDurationMinutes: 15,
		})
	})

	it('resets all settings to defaults while respecting detected browser locale', async() => {
		const languageSpy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('da-DK')
		const {settings, resetParentalSettings} = useParentalSettings()

		settings.playerName = 'Mikkel'
		settings.isMuted = true
		settings.reducedMotion = true
		settings.hiddenGameIds = Array.of('pop-it')

		resetParentalSettings()
		await nextTick()

		expect(settings).toMatchObject({
			...DEFAULT_PARENTAL_SETTINGS,
			locale: 'da-DK',
			hiddenGameIds: new Array<string>(),
		})
		languageSpy.mockRestore()
	})
})
