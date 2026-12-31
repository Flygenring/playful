import {useLocale} from '@/composable/state/useLocale'
import type {GameLocaleBundle} from '@/type/locale'
import {STAR_RACER_DANISH} from './da-DK'
import {STAR_RACER_ENGLISH_BRITISH} from './en-GB'
import type {StarRacerLocale} from './types'

export const STAR_RACER_GAME_ID = 'star-racer'

export const STAR_RACER_LOCALES: GameLocaleBundle<StarRacerLocale> = {
	'en-GB': STAR_RACER_ENGLISH_BRITISH,
	'da-DK': STAR_RACER_DANISH,
}

export function useStarRacerLocale() {
	const {useGameLocale, formatText} = useLocale()
	const copy = useGameLocale(STAR_RACER_GAME_ID, STAR_RACER_LOCALES)

	return {
		copy,
		formatText,
	}
}
