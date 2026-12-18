import {describe, expect, it} from 'vitest'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locales/en-GB'
import {formatText, useLocale} from './useLocale'

describe('useLocale', () => {
	it('replaces single and multiple named tokens in templates', () => {
		const formatted = formatText(ENGLISH_BRITISH_DICTIONARY.parentalGate.arithmeticLabel, {
			first: 7,
			operator: '+',
			second: 4,
		})

		expect(formatted).toBe('What is 7 + 4?')
	})

	it('replaces repeated occurrences of the same token within a template', () => {
		const formatted = formatText('{word} and {word} again', {word: 'play'})

		expect(formatted).toBe('play and play again')
	})

	it('returns the original template when parameters are omitted or unmatched', () => {
		expect(formatText('Static label')).toBe('Static label')
		expect(formatText('Page {current} of {total}', {unused: 1})).toBe('Page {current} of {total}')
	})

	it('exposes the British English dictionary reactively', () => {
		const {messages} = useLocale()

		expect(messages.value.appTitle).toBe('Playful')
		expect(messages.value.parentalSettings.reducedMotionLabel).toBe('Gentle Animations')
	})
})
