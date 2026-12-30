import {computed, ref, watch, type WatchSource} from 'vue'

/**
 * Tracks active multi-touch pointer IDs and automatically clears them
 * whenever watched modal, pause, or phase sources change.
 */
export function useActivePointers(resetSources?: ReadonlyArray<WatchSource<unknown>>) {
	const activeIds = ref<Set<number>>(new Set())

	const count = computed(() => activeIds.value.size)
	const isActive = computed(() => activeIds.value.size > 0)

	function has(pointerId: number): boolean {
		return activeIds.value.has(pointerId)
	}

	function track(pointerId: number): void {
		activeIds.value.add(pointerId)
	}

	function release(pointerId: number): void {
		activeIds.value.delete(pointerId)
	}

	function clear(): void {
		activeIds.value.clear()
	}

	if(resetSources && resetSources.length > 0) {
		watch(resetSources, () => {
			clear()
		})
	}

	return {
		activeIds,
		count,
		isActive,
		has,
		track,
		release,
		clear,
	}
}
