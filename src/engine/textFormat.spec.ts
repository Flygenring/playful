import {describe, expect, it} from 'vitest'
import {toTitleCase} from './textFormat'

describe('toTitleCase', () => {
	it('converts lowercase, uppercase, and hyphenated names into Title Case', () => {
		expect(toTitleCase('liam')).toBe('Liam')
		expect(toTitleCase('EMMA')).toBe('Emma')
		expect(toTitleCase('anna-marie')).toBe('Anna-Marie')
		expect(toTitleCase('liam o\'connor')).toBe('Liam O\'Connor')
		expect(toTitleCase('   ')).toBe('')
	})
})
