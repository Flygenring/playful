import {beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {findRegisteredGame, REGISTERED_GAMES, useGameRegistry} from './registry'

describe('Game Registry', () => {
	beforeEach(() => {
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
		settings.hiddenGameIds = new Array<string>()
	})

	it('exposes registered mini-games in the lobby and resolves their lazy component loader', async() => {
		const {lobbyGames} = useGameRegistry()

		expect(REGISTERED_GAMES).toHaveLength(4)
		expect(lobbyGames.value).toHaveLength(4)
		expect(lobbyGames.value.at(0)).toMatchObject({
			id: 'speed-tap',
			title: 'Speed Tap',
		})
		expect(lobbyGames.value.at(1)).toMatchObject({
			id: 'pop-it',
			title: 'Pop It',
		})
		expect(lobbyGames.value.at(2)).toMatchObject({
			id: 'star-racer',
			title: 'Star Racer',
		})
		expect(lobbyGames.value.at(3)).toMatchObject({
			id: 'abc-snake',
			title: 'ABC Snake',
		})

		const resolved = findRegisteredGame('speed-tap')
		expect(resolved).toBeDefined()
		const loadedModule = await resolved!.component()
		expect(loadedModule.default).toBeDefined()
	})
})
