import {onUnmounted, watch, type Ref} from 'vue'
import {GAME_RESUME_THRESHOLD_SECONDS} from '@/constant/interface'
import {MILLISECONDS_PER_SECOND} from '@/constant/time'
import {useParentalSession} from './useParentalSession'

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

	function bindRoundLifecycle<Phase extends string, Snapshot>(options: {
		readonly gameId: string
		readonly phase: Ref<Phase>
		readonly isPlayingPhase: (currentPhase: Phase) => boolean
		readonly canSaveSnapshot: () => boolean
		readonly createSnapshot: () => Snapshot
	}): void {
		const {setGameplayActive} = useParentalSession()

		watch(
			options.phase,
			(currentPhase) => setGameplayActive(options.isPlayingPhase(currentPhase)),
			{immediate: true},
		)

		onUnmounted(() => {
			setGameplayActive(false)
			if(options.canSaveSnapshot()) {
				saveGameSnapshot(options.gameId, options.createSnapshot())
			}
		})
	}

	return {
		saveGameSnapshot,
		peekGameSnapshot,
		clearGameSnapshot,
		bindRoundLifecycle
	}
}
