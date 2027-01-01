import {describe, expect, it} from 'vitest'
import {buildCssVariables} from './styleVariables'

describe('buildCssVariables', () => {
	it('converts camelCase keys into prefixed kebab-case CSS custom properties', () => {
		const variables = buildCssVariables('star-racer', {
			skyTop: '#38bdf8',
			badgeOverlay: 'rgba(15, 23, 42, 0.22)',
			border: '#14532d',
		})

		expect(variables).toEqual({
			'--star-racer-sky-top': '#38bdf8',
			'--star-racer-badge-overlay': 'rgba(15, 23, 42, 0.22)',
			'--star-racer-border': '#14532d',
		})
	})

	it('returns an empty record when given no entries', () => {
		expect(buildCssVariables('empty', {})).toEqual({})
	})
})
