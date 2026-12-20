import {computed, reactive, readonly, type ComputedRef} from 'vue'
import {DANISH_DICTIONARY} from '@/locale/da-DK'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import type {
	GameLocaleBundle,
	GameLocaleEntry,
	LocaleDictionary,
	SupportedLocale,
} from '@/type/locale'
import {useParentalSession} from './useParentalSession'

const SHELL_DICTIONARIES: Record<SupportedLocale, LocaleDictionary> = {
	'en-GB': ENGLISH_BRITISH_DICTIONARY,
	'da-DK': DANISH_DICTIONARY,
}

const registeredGameLocales = reactive<Record<string, GameLocaleBundle<GameLocaleEntry>>>({})

/**
 * Registers a mini-game's localised string bundle under its unique game identifier.
 */
export function registerGameLocale<Entry extends GameLocaleEntry>(
	gameId: string,
	bundle: GameLocaleBundle<Entry>,
): void {
	registeredGameLocales[gameId] = bundle
}

/**
 * Formats a localised template string by replacing `{key}` tokens with provided values.
 */
export function formatText(
	template: string,
	parameters?: Record<string, string | number>,
): string {
	if(!parameters) {
		return template
	}

	return Object.entries(parameters).reduce((accumulatedText, entry) => {
		const tokenKey = entry.at(0) ?? ''
		const tokenValue = String(entry.at(1) ?? '')
		return accumulatedText.split(`{${tokenKey}}`).join(tokenValue)
	}, template)
}

export function useLocale() {
	const {settings} = useParentalSession()

	const activeLocale = computed<SupportedLocale>(() => settings.locale)

	const messages = computed<LocaleDictionary>(
		() => SHELL_DICTIONARIES[settings.locale] ?? ENGLISH_BRITISH_DICTIONARY,
	)

	function resolveGameTitle(gameId: string, localeOverride?: SupportedLocale): string {
		const bundle = registeredGameLocales[gameId]
		if(!bundle) {
			return gameId
		}

		const targetLocale = localeOverride ?? settings.locale
		return bundle[targetLocale]?.title ?? bundle['en-GB'].title
	}

	function resolveGameDescription(gameId: string, localeOverride?: SupportedLocale): string {
		const bundle = registeredGameLocales[gameId]
		if(!bundle) {
			return ''
		}
		const targetLocale = localeOverride ?? settings.locale
		return bundle[targetLocale]?.description ?? bundle['en-GB'].description
	}

	function useGameLocale<Entry extends GameLocaleEntry>(
		gameId: string,
		fallbackBundle: GameLocaleBundle<Entry>,
	): ComputedRef<Entry> {
		return computed<Entry>(() => {
			const bundle = (registeredGameLocales[gameId] as GameLocaleBundle<Entry> | undefined) ?? fallbackBundle
			return bundle[settings.locale] ?? bundle['en-GB']
		})
	}

	return {
		activeLocale,
		messages: readonly(messages),
		formatText,
		resolveGameTitle,
		resolveGameDescription,
		useGameLocale,
	}
}
