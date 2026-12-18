import { readonly, ref } from 'vue'
import { ENGLISH_BRITISH_DICTIONARY } from '@/locales/en-GB'
import type { LocaleDictionary } from '@/types/locale'

const activeDictionary = ref<LocaleDictionary>(ENGLISH_BRITISH_DICTIONARY)

/**
 * Formats a localised template string by replacing `{key}` tokens with provided values.
 */
export function formatText(
	template: string,
	parameters?: Record<string, string | number>,
): string {
	if (!parameters) {
		return template
	}

	return Object.entries(parameters).reduce((accumulatedText, entry) => {
		const tokenKey = entry.at(0) ?? ''
		const tokenValue = String(entry.at(1) ?? '')
		return accumulatedText.split(`{${tokenKey}}`).join(tokenValue)
	}, template)
}

export function useLocale() {
	return {
		messages: readonly(activeDictionary),
		formatText,
	}
}
