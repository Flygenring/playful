import {nextTick} from 'vue'
import {beforeEach, describe, expect, it, vi} from 'vitest'
import {formatText, registerGameLocale, useLocale} from './useLocale.ts'
import {useParentalSession} from '../composable/session/useParentalSession.ts'
import {detectBrowserLocale, STORAGE_KEY_PARENTAL_SETTINGS} from '@/constant/defaultSettings.ts'

describe('useLocale', () => {
	beforeEach(() => {
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
	})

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

		const formattedChallenge = formatText(
			messages.value.parental.gate.challenge.prompt,
			{
				first: 4,
				operator: '+',
				second: 5,
			},
		)
		expect(formattedChallenge).toBe('What is 4 + 5?')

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

describe('locale detection in useLocale & browser', () => {
	beforeEach(() => {
		localStorage.clear()
		const {settings} = useParentalSession()
		settings.locale = 'en-GB'
	})

	it('detects da-DK when navigator.language starts with da and falls back to en-GB otherwise', () => {
		const languageSpy = vi.spyOn(navigator, 'language', 'get')

		languageSpy.mockReturnValue('da-DK')
		expect(detectBrowserLocale()).toBe('da-DK')

		languageSpy.mockReturnValue('da')
		expect(detectBrowserLocale()).toBe('da-DK')

		languageSpy.mockReturnValue('en-US')
		expect(detectBrowserLocale()).toBe('en-GB')

		languageSpy.mockReturnValue('fr-FR')
		expect(detectBrowserLocale()).toBe('en-GB')

		languageSpy.mockRestore()
	})

	it('formats multiple placeholder tokens cleanly', () => {
		expect(formatText('Side {current} af {total}', {current: 1, total: 3})).toBe('Side 1 af 3')
	})

	it('switches shell messages and dynamically registered game titles reactively', async() => {
		registerGameLocale('memory-cards', {
			'en-GB': {title: 'Memory Cards', description: 'Game with cards and memory.'},
			'da-DK': {title: 'Vendespil', description: 'Spil hvor man vender.'},
		})

		const {settings} = useParentalSession()
		const {activeLocale, messages, resolveGameTitle, resolveGameDescription} = useLocale()

		expect(activeLocale.value).toBe('en-GB')
		expect(messages.value.views.lobby.selectGame).toBe('Choose a Game')
		expect(resolveGameTitle('memory-cards')).toBe('Memory Cards')
		expect(resolveGameDescription('memory-cards')).toBe('Game with cards and memory.')

		settings.locale = 'da-DK'
		await nextTick()

		expect(activeLocale.value).toBe('da-DK')
		expect(messages.value.views.lobby.selectGame).toBe('Vælg et spil')
		expect(resolveGameTitle('memory-cards')).toBe('Vendespil')
		expect(resolveGameDescription('memory-cards')).toBe('Spil hvor man vender.')
		expect(JSON.parse(localStorage.getItem(STORAGE_KEY_PARENTAL_SETTINGS) ?? '{}').locale).toBe(
			'da-DK',
		)
	})
})
