import {ref, toValue, watch, type MaybeRefOrGetter} from 'vue'
import {readStoredNumber, writeStoredNumber} from '@/engine/storage.ts'

/**
 * Tracks and persists a numeric high score in `localStorage` for a static or reactive storage key.
 */
export function useHighScore(storageKey: MaybeRefOrGetter<string>) {
	const highScore = ref(readStoredNumber(toValue(storageKey)))

	watch(
		() => toValue(storageKey),
		(nextKey) => {
			highScore.value = readStoredNumber(nextKey)
		},
	)

	function recordScore(candidateScore: number): boolean {
		if(candidateScore <= highScore.value) {
			return false
		}
		highScore.value = candidateScore
		writeStoredNumber(toValue(storageKey), candidateScore)
		return true
	}

	return {
		highScore,
		recordScore,
	}
}
