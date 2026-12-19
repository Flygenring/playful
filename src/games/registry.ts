import {computed} from 'vue'
import {registerGameLocale, useLocale} from '@/composables/useLocale'
import {SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES} from '@/games/speed-tap/locales'
import type {RegisteredGame} from '@/types/game'
import type {LobbyGameEntry} from '@/types/lobby'

registerGameLocale(SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES)

/**
 * Add active mini-games here. Each entry automatically appears in the lobby
 * and resolves dynamically inside `Game.vue`.
 */
export const REGISTERED_GAMES: ReadonlyArray<RegisteredGame> = Array.of<RegisteredGame>({
	id: SPEED_TAP_GAME_ID,
	accentColor: '#38bdf8',
	borderColor: '#0369a1',
	iconShape: 'star',
	component: () => import('@/games/speed-tap/SpeedTap.vue'),
})

export function findRegisteredGame(gameId: string): RegisteredGame | undefined {
	return REGISTERED_GAMES.find((entry) => entry.id === gameId)
}

export function useGameRegistry() {
	const {resolveGameTitle} = useLocale()

	const lobbyGames = computed<Array<LobbyGameEntry>>(() => {
		return REGISTERED_GAMES.map((game) => ({
			id: game.id,
			routeName: game.id,
			title: resolveGameTitle(game.id),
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
