import {beforeEach, describe, expect, it} from 'vitest'
import {useGameLobbyVisibility} from './useGameLobbyVisibility.ts'
import {useParentalSettings} from './useParentalSettings.ts'

describe('useGameLobbyVisibility', () => {
	beforeEach(() => {
		localStorage.clear()
		useParentalSettings().settings.hiddenGameIds = new Array<string>()
	})

	it('toggles visibility on and off while preventing the final visible game from being hidden', () => {
		const {isGameVisibleInLobby, toggleGameLobbyVisibility} = useGameLobbyVisibility()
		const totalGames = 3

		expect(isGameVisibleInLobby('speed-tap')).toBe(true)
		expect(isGameVisibleInLobby('pop-it')).toBe(true)
		expect(isGameVisibleInLobby('star-racer')).toBe(true)

		toggleGameLobbyVisibility('speed-tap', totalGames)
		toggleGameLobbyVisibility('pop-it', totalGames)

		expect(isGameVisibleInLobby('speed-tap')).toBe(false)
		expect(isGameVisibleInLobby('pop-it')).toBe(false)
		expect(isGameVisibleInLobby('star-racer')).toBe(true)

		// Attempting to hide the last remaining visible game is ignored
		toggleGameLobbyVisibility('star-racer', totalGames)
		expect(isGameVisibleInLobby('star-racer')).toBe(true)

		// Re-enabling a hidden game restores its visibility
		toggleGameLobbyVisibility('speed-tap', totalGames)
		expect(isGameVisibleInLobby('speed-tap')).toBe(true)
	})
})
