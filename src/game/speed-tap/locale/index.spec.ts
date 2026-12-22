import {describe, it} from 'vitest'
import {assertGameLocaleParity} from '@/locale/localeParityHelper'
import {SPEED_TAP_LOCALES} from './index'

describe('Speed Tap per-game locales', () => {
	it('keeps en-GB and da-DK keys and interpolation placeholders in parity', () => {
		assertGameLocaleParity(SPEED_TAP_LOCALES)
	})
})
