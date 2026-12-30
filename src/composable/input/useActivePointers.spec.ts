import {nextTick, ref, type WatchSource} from 'vue'
import {describe, expect, it} from 'vitest'
import {useActivePointers} from './useActivePointers.ts'

describe('useActivePointers', () => {
	it('tracks, queries, releases, and clears distinct pointer IDs', () => {
		const pointers = useActivePointers()

		expect(pointers.count.value).toBe(0)
		expect(pointers.isActive.value).toBe(false)

		pointers.track(1)
		pointers.track(1)
		pointers.track(2)

		expect(pointers.has(1)).toBe(true)
		expect(pointers.has(2)).toBe(true)
		expect(pointers.count.value).toBe(2)
		expect(pointers.isActive.value).toBe(true)

		pointers.release(1)
		expect(pointers.has(1)).toBe(false)
		expect(pointers.count.value).toBe(1)

		pointers.clear()
		expect(pointers.count.value).toBe(0)
		expect(pointers.isActive.value).toBe(false)
	})

	it('automatically clears active pointers when any watched source changes', async() => {
		const isModalOpen = ref(false)
		const phase = ref<'start' | 'playing'>('playing')
		const pointers = useActivePointers(Array.of<WatchSource<unknown>>(isModalOpen, phase))

		pointers.track(4)
		pointers.track(7)
		expect(pointers.count.value).toBe(2)

		isModalOpen.value = true
		await nextTick()
		expect(pointers.count.value).toBe(0)

		pointers.track(9)
		expect(pointers.count.value).toBe(1)

		phase.value = 'start'
		await nextTick()
		expect(pointers.count.value).toBe(0)
	})
})
