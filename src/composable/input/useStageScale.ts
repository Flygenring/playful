import {computed, type Ref} from 'vue'
import {STAGE_MINIMUM_SCALE_FACTOR, STAGE_REFERENCE_SHORT_SIDE_PIXELS} from '@/constant/interface'
import type {Dimensions, PointCoordinates} from '@/type/common'

/**
 * Scales virtual stage dimensions proportionally on narrow viewports so game entities
 * and clearance zones stay well-proportioned without crowding small screens.
 */
export function useStageScale(rawDimensions: Ref<Dimensions>) {
	const scaleFactor = computed<number>(() => {
		const shortSide = Math.min(rawDimensions.value.width, rawDimensions.value.height)
		if(shortSide >= STAGE_REFERENCE_SHORT_SIDE_PIXELS) {
			return 1
		}
		return Math.max(STAGE_MINIMUM_SCALE_FACTOR, shortSide / STAGE_REFERENCE_SHORT_SIDE_PIXELS)
	})

	const scaledDimensions = computed<Dimensions>(() => ({
		width: Math.round(rawDimensions.value.width / scaleFactor.value),
		height: Math.round(rawDimensions.value.height / scaleFactor.value),
	}))

	function toVirtualCoordinates(localPoint: PointCoordinates): PointCoordinates {
		return {
			x: localPoint.x / scaleFactor.value,
			y: localPoint.y / scaleFactor.value,
		}
	}

	function toLocalStageCoordinates(virtualPoint: PointCoordinates): PointCoordinates {
		return {
			x: virtualPoint.x * scaleFactor.value,
			y: virtualPoint.y * scaleFactor.value,
		}
	}

	return {
		scaleFactor,
		scaledDimensions,
		toVirtualCoordinates,
		toLocalStageCoordinates,
	}
}
