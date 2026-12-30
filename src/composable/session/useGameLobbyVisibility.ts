import {useParentalSettings} from './useParentalSettings.ts'

/**
 * Manages which registered mini-games appear on the home lobby carousel,
 * guaranteeing at least one game always remains visible.
 */
export function useGameLobbyVisibility() {
	const {settings} = useParentalSettings()

	function isGameVisibleInLobby(gameId: string): boolean {
		return !settings.hiddenGameIds.includes(gameId)
	}

	function toggleGameLobbyVisibility(gameId: string, totalRegisteredGames: number): void {
		const currentlyHidden = settings.hiddenGameIds.includes(gameId)
		if(currentlyHidden) {
			settings.hiddenGameIds = settings.hiddenGameIds.filter((id) => id !== gameId)
			return
		}

		const currentlyHiddenCount = settings.hiddenGameIds.length
		if(totalRegisteredGames - currentlyHiddenCount <= 1) {
			return
		}

		settings.hiddenGameIds = Array.from(new Set(settings.hiddenGameIds.concat(gameId)))
	}

	return {
		isGameVisibleInLobby,
		toggleGameLobbyVisibility,
	}
}
