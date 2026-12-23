import {beforeEach, describe, expect, it} from 'vitest'
import {
	clearAllPlayfulStorageKeys,
	collectStoredApplicationData,
	readStoredJson,
	readStoredNumber,
	removeStoredKey,
	writeStoredJson,
	writeStoredNumber,
} from './storage'

describe('storage engine', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('reads and writes JSON objects safely and returns null on missing or malformed values', () => {
		expect(readStoredJson('playful.missing')).toBeNull()

		writeStoredJson('playful.sample.v1', {enabled: true, count: 4})
		expect(readStoredJson<{enabled: boolean; count: number}>('playful.sample.v1')).toEqual({
			enabled: true,
			count: 4,
		})

		localStorage.setItem('playful.corrupt.v1', '{invalid-json')
		expect(readStoredJson('playful.corrupt.v1')).toBeNull()
	})

	it('reads, writes, and removes numeric entries with 0 fallback', () => {
		expect(readStoredNumber('playful.score.v1')).toBe(0)

		writeStoredNumber('playful.score.v1', 95)
		expect(readStoredNumber('playful.score.v1')).toBe(95)

		localStorage.setItem('playful.score.v1', 'not-a-number')
		expect(readStoredNumber('playful.score.v1')).toBe(0)

		removeStoredKey('playful.score.v1')
		expect(readStoredNumber('playful.score.v1')).toBe(0)
	})

	it('collects and clears only keys prefixed with playful. in sorted order', () => {
		writeStoredNumber('playful.zebra.v1', 12)
		writeStoredJson('playful.alpha.v1', {mode: 'bubbles'})
		localStorage.setItem('unrelated.key', 'keep-me')

		const collected = collectStoredApplicationData()
		expect(collected).toEqual(
			Array.of(
				{key: 'playful.alpha.v1', value: {mode: 'bubbles'}},
				{key: 'playful.zebra.v1', value: 12},
			),
		)

		clearAllPlayfulStorageKeys()
		expect(collectStoredApplicationData()).toHaveLength(0)
		expect(localStorage.getItem('unrelated.key')).toBe('keep-me')
	})
})
