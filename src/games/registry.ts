import {computed} from 'vue'
import {useLocale} from '@/composables/useLocale'
import type {RegisteredGame} from '@/types/game'
import type {LobbyGameEntry} from '@/types/lobby'

/**
 * Add active mini-games here. Each entry automatically appears in the lobby
 * and resolves dynamically inside `Game.vue`.
 */
export const REGISTERED_GAMES: ReadonlyArray<RegisteredGame> = Array.of<RegisteredGame>({
	id: 'speed-tap',
	titleKey: 'speedTap',
	accentColor: '#38bdf8',
	borderColor: '#0369a1',
	iconShape: 'star',
	component: () => import('@/games/speed-tap/SpeedTap.vue'),
})

export function findRegisteredGame(gameId: string): RegisteredGame | undefined {
	return REGISTERED_GAMES.find((entry) => entry.id === gameId)
}

export function useGameRegistry() {
	const {messages} = useLocale()

	const lobbyGames = computed<Array<LobbyGameEntry>>(() => {
		return REGISTERED_GAMES.map((game) => ({
			id: game.id,
			routeName: game.id,
			title: messages.value.games[game.titleKey] ?? game.id,
			accentColor: game.accentColor,
			borderColor: game.borderColor,
			iconShape: game.iconShape,
		}))
	})

	return {
		registeredGames: REGISTERED_GAMES,
		lobbyGames,
		findRegisteredGame,
	}
}
