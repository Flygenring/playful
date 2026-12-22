import {describe, it} from 'vitest'
import {assertGameLocaleParity} from '@/locale/localeParityHelper'
import {POP_IT_LOCALES} from './index'

describe('Pop It per-game locales', () => {
	it('keeps en-GB and da-DK keys and interpolation placeholders in parity', () => {
		assertGameLocaleParity(POP_IT_LOCALES)
	})
})

