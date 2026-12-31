import {useLocale} from '@/composable/state/useLocale'
import type {GameLocaleBundle} from '@/type/locale'
import {POP_IT_DANISH} from './da-DK'
import {POP_IT_ENGLISH_BRITISH} from './en-GB'
import type {PopItLocale} from './types'

export const POP_IT_GAME_ID = 'pop-it'

export const POP_IT_LOCALES: GameLocaleBundle<PopItLocale> = {
	'en-GB': POP_IT_ENGLISH_BRITISH,
	'da-DK': POP_IT_DANISH,
}

export function usePopItLocale() {
	const {useGameLocale, formatText} = useLocale()
	const copy = useGameLocale(POP_IT_GAME_ID, POP_IT_LOCALES)

	return {
		copy,
		formatText,
	}
}
