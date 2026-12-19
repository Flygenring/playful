import {describe, expect, it} from 'vitest'
import {ENGLISH_BRITISH_DICTIONARY} from './index'
import {GAMES} from './games'
import {PARENTAL} from './parental'
import {USER} from './user'
import {VIEWS} from './views'

/**
 * Recursively collects all leaf string paths and values from a nested dictionary object.
 */
function collectDictionaryLeaves(
	node: Record<string, unknown>,
	prefix = '',
): Array<{path: string; value: unknown}> {
	const entries = new Array<{path: string; value: unknown}>()

	for(const key of Object.keys(node)) {
		const currentPath = prefix ? `${prefix}.${key}` : key
		const value = node[key]

		if(typeof value === 'object' && value !== null) {
			entries.push(
				...collectDictionaryLeaves(value as Record<string, unknown>, currentPath),
			)
		} else {
			entries.push({path: currentPath, value})
		}
	}

	return entries
}

describe('ENGLISH_BRITISH_DICTIONARY modular exports', () => {
	it('aggregates all domain modules accurately into the root dictionary', () => {
		expect(ENGLISH_BRITISH_DICTIONARY.appTitle).toBe('Playful')
		expect(ENGLISH_BRITISH_DICTIONARY.games).toBe(GAMES)
		expect(ENGLISH_BRITISH_DICTIONARY.views).toBe(VIEWS)
		expect(ENGLISH_BRITISH_DICTIONARY.user).toBe(USER)
		expect(ENGLISH_BRITISH_DICTIONARY.parental).toBe(PARENTAL)
	})

	it('ensures every leaf translation entry is a non-empty string with balanced tokens', () => {
		const leaves = collectDictionaryLeaves(
			ENGLISH_BRITISH_DICTIONARY as unknown as Record<string, unknown>,
		)

		expect(leaves.length).toBeGreaterThan(0)

		for(const entry of leaves) {
			expect(typeof entry.value, `Expected string at ${entry.path}`).toBe('string')

			const text = entry.value as string
			expect(text.trim().length, `Empty string at ${entry.path}`).toBeGreaterThan(0)

			const openingBraces = text.match(/\{/g)?.length ?? 0
			const closingBraces = text.match(/\}/g)?.length ?? 0
			expect(
				openingBraces,
				`Unbalanced placeholder braces in ${entry.path}: "${text}"`,
			).toBe(closingBraces)
		}
	})
})
