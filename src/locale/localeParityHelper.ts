import {expect} from 'vitest'
import type {GameLocaleBundle, GameLocaleEntry} from '@/type/locale'

interface StringLeaf {
	path: string
	value: string
}

function collectStringLeaves(node: unknown, prefix = ''): Array<StringLeaf> {
	if(typeof node === 'object' && node !== null) {
		return Object.entries(node as Record<string, unknown>).flatMap((entry) => {
			const [key, child] = entry
			const nextPath = prefix ? `${prefix}.${key}` : key
			return collectStringLeaves(child, nextPath)
		})
	}
	return Array.of<StringLeaf>({path: prefix, value: String(node)})
}

function extractTokens(template: string): Array<string> {
	const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? new Array<string>()
	return Array.from(matches).sort()
}

/**
 * Verifies that `en-GB` and `da-DK` entries in a per-game locale bundle have
 * identical leaf keys, non-empty strings, and matching `{token}` placeholders.
 */
export function assertGameLocaleParity<Entry extends GameLocaleEntry>(
	bundle: GameLocaleBundle<Entry>,
): void {
	const englishLeaves = collectStringLeaves(bundle['en-GB'])
	const danishLeaves = collectStringLeaves(bundle['da-DK'])

	expect(danishLeaves.map((leaf) => leaf.path)).toEqual(
		englishLeaves.map((leaf) => leaf.path),
	)

	for(let index = 0; index < englishLeaves.length; index += 1) {
		const englishLeaf = englishLeaves.at(index)
		const danishLeaf = danishLeaves.at(index)
		expect(englishLeaf?.value.trim().length).toBeGreaterThan(0)
		expect(danishLeaf?.value.trim().length).toBeGreaterThan(0)
		expect(extractTokens(danishLeaf?.value ?? '')).toEqual(
			extractTokens(englishLeaf?.value ?? ''),
		)
	}
}
