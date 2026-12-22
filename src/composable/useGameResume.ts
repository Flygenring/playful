import {GAME_RESUME_THRESHOLD_SECONDS} from '@/constant/interface'
import {MILLISECONDS_PER_SECOND} from '@/constant/time'

interface SavedGameSnapshot<Snapshot> {
	readonly gameId: string
	readonly savedAtTimestamp: number
	readonly snapshot: Snapshot
}

let activeSavedSnapshot: SavedGameSnapshot<unknown> | null = null

/**
 * Stores a temporary in-memory snapshot when a player exits an active round,
 * allowing them to resume within `GAME_RESUME_THRESHOLD_SECONDS`.
 */
export function useGameResume() {
	function saveGameSnapshot<Snapshot>(gameId: string, snapshot: Snapshot): void {
		activeSavedSnapshot = {
			gameId,
			savedAtTimestamp: Date.now(),
			snapshot,
		}
	}

	function peekGameSnapshot<Snapshot>(gameId: string): Snapshot | null {
		if(!activeSavedSnapshot || activeSavedSnapshot.gameId !== gameId) {
			return null
		}
		const ageSeconds = (Date.now() - activeSavedSnapshot.savedAtTimestamp) / MILLISECONDS_PER_SECOND
		if(ageSeconds > GAME_RESUME_THRESHOLD_SECONDS) {
			activeSavedSnapshot = null
			return null
		}
		return activeSavedSnapshot.snapshot as Snapshot
	}

	function clearGameSnapshot(gameId?: string): void {
		if(!activeSavedSnapshot) {
			return
		}
		if(!gameId || activeSavedSnapshot.gameId === gameId) {
			activeSavedSnapshot = null
		}
	}

	return {
		saveGameSnapshot,
		peekGameSnapshot,
		clearGameSnapshot,
	}
}
