import {ref} from 'vue'
import {describe, expect, it} from 'vitest'
import {STAGE_MINIMUM_SCALE_FACTOR} from '@/constant/interface'
import {useStageScale} from './useStageScale'

describe('useStageScale', () => {
	it('keeps 1:1 dimensions on tablet/desktop viewports and scales down proportionally on narrow screens', () => {
		const rawDimensions = ref({width: 1024, height: 768})
		const {scaleFactor, scaledDimensions, toVirtualCoordinates, toLocalStageCoordinates} =
			useStageScale(rawDimensions)

		expect(scaleFactor.value).toBe(1)
		expect(scaledDimensions.value).toEqual({width: 1024, height: 768})

		// Narrow phone portrait (360 / 720 = 0.5 -> clamped to STAGE_MINIMUM_SCALE_FACTOR)
		rawDimensions.value = {width: 360, height: 800}
		expect(scaleFactor.value).toBe(STAGE_MINIMUM_SCALE_FACTOR)
		expect(scaledDimensions.value).toEqual({
			width: Math.round(360 / STAGE_MINIMUM_SCALE_FACTOR),
			height: Math.round(800 / STAGE_MINIMUM_SCALE_FACTOR),
		})

		const virtualPoint = toVirtualCoordinates({x: 58, y: 116})
		expect(virtualPoint.x).toBeCloseTo(100, 5)
		expect(virtualPoint.y).toBeCloseTo(200, 5)

		const restoredPoint = toLocalStageCoordinates(virtualPoint)
		expect(restoredPoint.x).toBeCloseTo(58, 5)
		expect(restoredPoint.y).toBeCloseTo(116, 5)
	})
})
