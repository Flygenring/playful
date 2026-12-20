import {beforeEach, describe, expect, it} from 'vitest'
import {useParentalSession} from '@/composable/useParentalSession'
import {findRegisteredGame, REGISTERED_GAMES, useGameRegistry} from './registry'

describe('Game Registry', () => {
	beforeEach(() => {
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
		settings.hiddenGameIds = new Array<string>()
	})

	it('exposes registered mini-games in the lobby and resolves their lazy component loader', async() => {
		const {lobbyGames} = useGameRegistry()

		expect(REGISTERED_GAMES).toHaveLength(1)
		expect(lobbyGames.value).toHaveLength(1)
		expect(lobbyGames.value.at(0)).toMatchObject({
			id: 'speed-tap',
			routeName: 'speed-tap',
			title: 'Speed Tap',
		})

		const resolved = findRegisteredGame('speed-tap')
		expect(resolved).toBeDefined()
		const loadedModule = await resolved!.component()
		expect(loadedModule.default).toBeDefined()
	})
})
