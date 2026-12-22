import {describe, it} from 'vitest'
import {assertGameLocaleParity} from '@/locale/localeParityHelper'
import {STAR_RACER_LOCALES} from './index'

describe('Star Racer per-game locales', () => {
	it('keeps en-GB and da-DK keys and interpolation placeholders in parity', () => {
		assertGameLocaleParity(STAR_RACER_LOCALES)
	})
})
