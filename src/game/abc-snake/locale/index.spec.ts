import {describe, it} from 'vitest'
import {assertGameLocaleParity} from '@/locale/localeParityHelper'
import {ABC_SNAKE_LOCALES} from './index'

describe('ABC Snake per-game locales', () => {
	it('keeps en-GB and da-DK keys and interpolation placeholders in parity', () => {
		assertGameLocaleParity(ABC_SNAKE_LOCALES)
	})
})
