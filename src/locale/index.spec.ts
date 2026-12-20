import {describe, expect, it} from 'vitest'
import {DANISH_DICTIONARY} from '@/locale/da-DK'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import type {LocaleDictionary} from '@/type/locale'

interface LeafEntry {
	path: string
	value: unknown
}

interface LocaleDictionaryEntry {
	code: string
	dictionary: LocaleDictionary
}

function collectLeafEntries(node: unknown, prefix = ''): Array<LeafEntry> {
	if(typeof node === 'object' && node !== null && !Array.isArray(node)) {
		const entries = Object.entries(node as Record<string, unknown>)
		if(entries.length === 0) {
			return Array.of<LeafEntry>({path: prefix, value: node})
		}
		return entries.flatMap((entry) => {
			const [key, child] = entry
			const nextPath = prefix ? `${prefix}.${key}` : key
			return collectLeafEntries(child, nextPath)
		})
	}
	return Array.of<LeafEntry>({path: prefix, value: node})
}

function extractInterpolationTokens(template: string): Array<string> {
	const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? new Array<string>()
	return Array.from(matches).sort()
}

describe('Global shell locale dictionaries', () => {
	const dictionaries = Array.of<LocaleDictionaryEntry>(
		{code: 'en-GB', dictionary: ENGLISH_BRITISH_DICTIONARY},
		{code: 'da-DK', dictionary: DANISH_DICTIONARY},
	)

	it('populates every non-stub leaf string with valid single-brace interpolation tokens', () => {
		for(const item of dictionaries) {
			const entries = collectLeafEntries(item.dictionary)
			for(const entry of entries) {
				if(entry.path === 'user.session') {
					expect(entry.value).toEqual({})
					continue
				}

				if(Array.isArray(entry.value)) {
					expect(entry.value.length, `${item.code}:${entry.path} must not be empty`).toBeGreaterThan(0)
					for(const listItem of entry.value) {
						if(typeof listItem === 'object' && listItem !== null) {
							for(const nestedValue of Object.values(listItem as Record<string, unknown>)) {
								expect(typeof nestedValue).toBe('string')
								expect(String(nestedValue).trim().length).toBeGreaterThan(0)
							}
							continue
						}
						expect(typeof listItem).toBe('string')
						expect(String(listItem).trim().length).toBeGreaterThan(0)
					}
					continue
				}

				expect(typeof entry.value, `${item.code}:${entry.path} must be a string`).toBe('string')
				const text = entry.value as string
				expect(text.trim().length, `${item.code}:${entry.path} must not be empty`).toBeGreaterThan(0)
				expect(text).not.toContain('{{')
				expect(text).not.toContain('}}')
			}
		}
	})

	it('maintains identical keys and interpolation tokens between en-GB and da-DK', () => {
		const englishEntries = collectLeafEntries(ENGLISH_BRITISH_DICTIONARY)
		const danishEntries = collectLeafEntries(DANISH_DICTIONARY)

		expect(danishEntries.map((entry) => entry.path)).toEqual(
			englishEntries.map((entry) => entry.path),
		)

		for(let index = 0; index < englishEntries.length; index += 1) {
			const englishEntry = englishEntries.at(index)
			const danishEntry = danishEntries.at(index)
			if(typeof englishEntry?.value === 'string' && typeof danishEntry?.value === 'string') {
				expect(
					extractInterpolationTokens(danishEntry.value),
					`Token mismatch at ${englishEntry.path}`,
				).toEqual(extractInterpolationTokens(englishEntry.value))
			}
		}
	})
})
