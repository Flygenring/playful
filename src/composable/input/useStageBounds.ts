import {computed, onMounted, onUnmounted, ref, type Ref} from 'vue'
import type {Dimensions, PointCoordinates} from '@/type/common.ts'

const DEFAULT_STAGE_WIDTH = 1024
const DEFAULT_STAGE_HEIGHT = 768

/**
 * Tracks live pixel dimensions and aspect ratio of a stage container across
 * window resizes, and translates viewport pointer coordinates into local stage space.
 */
export function useStageBounds(stageReference: Ref<HTMLElement | null>) {
	const dimensions = ref<Dimensions>({
		width: typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : DEFAULT_STAGE_WIDTH,
		height: typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : DEFAULT_STAGE_HEIGHT,
	})

	function syncStageBounds(): void {
		const element = stageReference.value
		const fallbackWidth = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : DEFAULT_STAGE_WIDTH
		const fallbackHeight = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : DEFAULT_STAGE_HEIGHT

		if(!element) {
			dimensions.value = {width: fallbackWidth, height: fallbackHeight}
			return
		}

		const bounds = element.getBoundingClientRect()
		dimensions.value = {
			width: Math.max(1, bounds.width > 0 ? bounds.width : fallbackWidth),
			height: Math.max(1, bounds.height > 0 ? bounds.height : fallbackHeight),
		}
	}

	const aspectRatio = computed(() => dimensions.value.width / Math.max(1, dimensions.value.height))

	function toLocalCoordinates(event: PointerEvent): PointCoordinates {
		const bounds = stageReference.value?.getBoundingClientRect()
		if(!bounds) {
			return {x: event.clientX, y: event.clientY}
		}
		return {
			x: event.clientX - bounds.left,
			y: event.clientY - bounds.top,
		}
	}

	function toClientCoordinates(localPoint: PointCoordinates): PointCoordinates {
		const bounds = stageReference.value?.getBoundingClientRect()
		return {
			x: (bounds?.left ?? 0) + localPoint.x,
			y: (bounds?.top ?? 0) + localPoint.y,
		}
	}

	onMounted(() => {
		syncStageBounds()
		window.addEventListener('resize', syncStageBounds)
	})

	onUnmounted(() => {
		window.removeEventListener('resize', syncStageBounds)
	})

	return {
		dimensions,
		aspectRatio,
		syncStageBounds,
		toLocalCoordinates,
		toClientCoordinates,
	}
}
