import {describe, expect, it} from 'vitest'
import {formatText, useLocale} from './useLocale'

describe('useLocale', () => {
	it('exposes the nested British English dictionary sections', () => {
		const {messages} = useLocale()

		expect(messages.value.appTitle).toBe('Playful')
		expect(messages.value.views.lobby.selectGame).toBe('Choose a Game')
		expect(messages.value.user.settings.title).toBe('Settings')
		expect(messages.value.parental.gate.title).toBe('For Grown-Ups')
		expect(messages.value.parental.settings.title).toBe('Grown-Up Settings')
	})

	it('interpolates single and multiple placeholder tokens across nested paths', () => {
		const {messages} = useLocale()

		const formattedPage = formatText(messages.value.views.lobby.pageIndicator, {
			current: 1,
			total: 3,
		})
		expect(formattedPage).toBe('Page 1 of 3')

		const formattedArithmetic = formatText(
			messages.value.parental.gate.arithmetic.label,
			{
				first: 4,
				operator: '+',
				second: 5,
			},
		)
		expect(formattedArithmetic).toBe('What is 4 + 5?')

		const formattedRemaining = formatText(
			messages.value.parental.session.play.remaining,
			{
				formatted: '14:30',
			},
		)
		expect(formattedRemaining).toBe('Playtime left: 14:30')
	})

	it('leaves unknown placeholder tokens untouched when parameters are omitted', () => {
		expect(formatText('Hello {name}')).toBe('Hello {name}')
		expect(formatText('Page {current} of {total}', {current: 2})).toBe(
			'Page 2 of {total}',
		)
	})
})
