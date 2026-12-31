import {useLocale} from '@/composable/state/useLocale'
import type {GameLocaleBundle} from '@/type/locale'
import {ABC_SNAKE_DANISH} from './da-DK'
import {ABC_SNAKE_ENGLISH_BRITISH} from './en-GB'
import type {AbcSnakeLocale} from './types'

export const ABC_SNAKE_GAME_ID = 'abc-snake'

export const ABC_SNAKE_LOCALES: GameLocaleBundle<AbcSnakeLocale> = {
	'en-GB': ABC_SNAKE_ENGLISH_BRITISH,
	'da-DK': ABC_SNAKE_DANISH,
}

export function useAbcSnakeLocale() {
	const {useGameLocale, formatText} = useLocale()
	const copy = useGameLocale(ABC_SNAKE_GAME_ID, ABC_SNAKE_LOCALES)

	return {
		copy,
		formatText,
	}
}
