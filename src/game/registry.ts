import {computed} from 'vue'
import {registerGameLocale, useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {resetSpeedTapScores} from '@/game/speed-tap/composable/useSpeedTapSession'
import {SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES} from '@/game/speed-tap/locale'
import type {RegisteredGame} from '@/type/game'
import type {LobbyGameEntry} from '@/type/lobby'

registerGameLocale(SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES)

/**
 * Import the game tile images
 */
import speedTapTileImage from '@/assets/game/speed-tap.jpg'

/**
 * Add active mini-games here. Each entry automatically appears in the lobby
 * and resolves dynamically inside `Game.vue`.
 */
export const REGISTERED_GAMES: ReadonlyArray<RegisteredGame> = Array.of<RegisteredGame>({
	id: SPEED_TAP_GAME_ID,
	accentColor: '#38bdf8',
	borderColor: '#0369a1',
	imageUrl: speedTapTileImage,
	resetScores: resetSpeedTapScores,
	component: () => import('@/game/speed-tap/SpeedTap.vue'),
})

export function findRegisteredGame(gameId: string): RegisteredGame | undefined {
	return REGISTERED_GAMES.find((entry) => entry.id === gameId)
}

export function resetAllGameScores(): void {
	for(const game of REGISTERED_GAMES) {
		game.resetScores?.()
	}
}

export function useGameRegistry() {
	const {resolveGameTitle, resolveGameDescription} = useLocale()
	const {isGameVisibleInLobby} = useParentalSession()

	const lobbyGames = computed<Array<LobbyGameEntry>>(() => {
		return REGISTERED_GAMES
			.filter((game) => isGameVisibleInLobby(game.id))
			.map((game) => ({
				id: game.id,
				routeName: game.id,
				title: resolveGameTitle(game.id),
				description: resolveGameDescription(game.id),
				accentColor: game.accentColor,
				borderColor: game.borderColor,
				imageUrl: game.imageUrl,
			}))
	})

	return {
		registeredGames: REGISTERED_GAMES,
		lobbyGames,
		findRegisteredGame,
	}
}
