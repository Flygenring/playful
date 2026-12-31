import {useLocale} from '@/composable/state/useLocale'
import type {GameLocaleBundle} from '@/type/locale'
import {SPEED_TAP_DANISH} from './da-DK'
import {SPEED_TAP_ENGLISH_BRITISH} from './en-GB'
import type {SpeedTapLocale} from './types'

export const SPEED_TAP_GAME_ID = 'speed-tap'

export const SPEED_TAP_LOCALES: GameLocaleBundle<SpeedTapLocale> = {
	'en-GB': SPEED_TAP_ENGLISH_BRITISH,
	'da-DK': SPEED_TAP_DANISH,
}

export function useSpeedTapLocale() {
	const {useGameLocale, formatText} = useLocale()
	const copy = useGameLocale(SPEED_TAP_GAME_ID, SPEED_TAP_LOCALES)

	return {
		copy,
		formatText,
	}
}
