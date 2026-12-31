import {computed} from 'vue'
import {registerGameLocale, useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {COLOR_TOKENS} from '@/constant/color/tokens'
import {resetAbcSnakeScores} from '@/game/abc-snake/composable/useAbcSnakeSession'
import {ABC_SNAKE_GAME_ID, ABC_SNAKE_LOCALES} from '@/game/abc-snake/locale'
import {resetPopItScores} from '@/game/pop-it/composable/usePopItSession'
import {POP_IT_GAME_ID, POP_IT_LOCALES} from '@/game/pop-it/locale'
import {resetSpeedTapScores} from '@/game/speed-tap/composable/useSpeedTapSession'
import {SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES} from '@/game/speed-tap/locale'
import {resetStarRacerScores} from '@/game/star-racer/composable/useStarRacerSession'
import {STAR_RACER_GAME_ID, STAR_RACER_LOCALES} from '@/game/star-racer/locale'
import type {RegisteredGame} from '@/type/game'
import type {LobbyGameEntry} from '@/type/lobby'

registerGameLocale(SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES)
registerGameLocale(POP_IT_GAME_ID, POP_IT_LOCALES)
registerGameLocale(STAR_RACER_GAME_ID, STAR_RACER_LOCALES)
registerGameLocale(ABC_SNAKE_GAME_ID, ABC_SNAKE_LOCALES)

/**
 * Import the game tile images
 */
import speedTapTileImage from '@/assets/game/speed-tap.jpg'
import popItTileImage from '@/assets/game/pop-it.jpg'
import starRacerTileImage from '@/assets/game/star-racer.jpg'
import abcSnakeTileImage from '@/assets/game/abc-snake.jpg'

/**
 * Add active mini-games here. Each entry automatically appears in the lobby
 * and resolves dynamically inside `Game.vue`.
 */
export const REGISTERED_GAMES: ReadonlyArray<RegisteredGame> = Array.of<RegisteredGame>(
	{
		id: SPEED_TAP_GAME_ID,
		accentColor: COLOR_TOKENS.skyBase,
		borderColor: COLOR_TOKENS.skyDeep,
		imageUrl: speedTapTileImage,
		resetScores: resetSpeedTapScores,
		component: () => import('@/game/speed-tap/SpeedTap.vue'),
	},
	{
		id: POP_IT_GAME_ID,
		accentColor: COLOR_TOKENS.greenBase,
		borderColor: COLOR_TOKENS.greenDeep,
		imageUrl: popItTileImage,
		resetScores: resetPopItScores,
		component: () => import('@/game/pop-it/PopIt.vue'),
	},
	{
		id: STAR_RACER_GAME_ID,
		accentColor: COLOR_TOKENS.skyBase,
		borderColor: COLOR_TOKENS.skyDeep,
		imageUrl: starRacerTileImage,
		resetScores: resetStarRacerScores,
		component: () => import('@/game/star-racer/StarRacer.vue'),
	},
	{
		id: ABC_SNAKE_GAME_ID,
		accentColor: COLOR_TOKENS.orangeBase,
		borderColor: COLOR_TOKENS.amberDeep,
		imageUrl: abcSnakeTileImage,
		resetScores: resetAbcSnakeScores,
		component: () => import('@/game/abc-snake/AbcSnake.vue'),
	},
)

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
