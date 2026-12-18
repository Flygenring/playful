import { onMounted, onUnmounted, reactive, ref, type Ref } from 'vue'
import { useSoundEffects } from './useSoundEffects'

export interface NormalizedPointerState {
	isActive: boolean
	x: number
	y: number
	normalizedX: number
	normalizedY: number
}

export interface PointerInputHandlers {
	onPointerStart?: (state: NormalizedPointerState) => void
	onPointerMove?: (state: NormalizedPointerState) => void
	onPointerEnd?: (state: NormalizedPointerState) => void
}

export function usePointerInput(
	containerElement: Ref<HTMLElement | SVGSVGElement | null>,
	handlers?: PointerInputHandlers,
) {
	const { unlockAudioEngine } = useSoundEffects()
	const activePointerIdentifier = ref<number | null>(null)

	const pointerState = reactive<NormalizedPointerState>({
		isActive: false,
		x: 0,
		y: 0,
		normalizedX: 0,
		normalizedY: 0,
	})

	function updateCoordinatesFromEvent(event: PointerEvent): void {
		const target = containerElement.value
		if (!target) {
			return
		}
		const bounds = target.getBoundingClientRect()
		const safeWidth = Math.max(1, bounds.width)
		const safeHeight = Math.max(1, bounds.height)

		const clampedX = Math.min(Math.max(event.clientX - bounds.left, 0), safeWidth)
		const clampedY = Math.min(Math.max(event.clientY - bounds.top, 0), safeHeight)

		pointerState.x = clampedX
		pointerState.y = clampedY
		pointerState.normalizedX = clampedX / safeWidth
		pointerState.normalizedY = clampedY / safeHeight
	}

	function beginPointerInteraction(event: PointerEvent): void {
		// Ignore secondary resting palm touches while a primary finger is active
		if (activePointerIdentifier.value !== null) {
			return
		}
		void unlockAudioEngine()
		activePointerIdentifier.value = event.pointerId
		pointerState.isActive = true
		updateCoordinatesFromEvent(event)

		if ('setPointerCapture' in event.currentTarget!) {
			;(event.currentTarget as Element).setPointerCapture(event.pointerId)
		}

		handlers?.onPointerStart?.({ ...pointerState })
	}

	function movePointerInteraction(event: PointerEvent): void {
		if (event.pointerId !== activePointerIdentifier.value) {
			return
		}
		updateCoordinatesFromEvent(event)
		handlers?.onPointerMove?.({ ...pointerState })
	}

	function finishPointerInteraction(event: PointerEvent): void {
		if (event.pointerId !== activePointerIdentifier.value) {
			return
		}
		updateCoordinatesFromEvent(event)
		pointerState.isActive = false
		activePointerIdentifier.value = null
		handlers?.onPointerEnd?.({ ...pointerState })
	}

	onMounted(() => {
		const element = containerElement.value
		if (!element) {
			return
		}
		element.addEventListener('pointerdown', beginPointerInteraction as EventListener)
		element.addEventListener('pointermove', movePointerInteraction as EventListener)
		element.addEventListener('pointerup', finishPointerInteraction as EventListener)
		element.addEventListener('pointercancel', finishPointerInteraction as EventListener)
	})

	onUnmounted(() => {
		const element = containerElement.value
		if (!element) {
			return
		}
		element.removeEventListener('pointerdown', beginPointerInteraction as EventListener)
		element.removeEventListener('pointermove', movePointerInteraction as EventListener)
		element.removeEventListener('pointerup', finishPointerInteraction as EventListener)
		element.removeEventListener('pointercancel', finishPointerInteraction as EventListener)
	})

	return {
		pointerState,
	}
}
