import {computed, type Ref} from 'vue'
import {useStageBounds} from '@/composable/input/useStageBounds'
import {
	CAR_PORTRAIT_SCREEN_ANCHOR_RATIO,
	CAR_SCREEN_ANCHOR_RATIO,
	TRACK_MAXIMUM_ASPECT_RATIO,
	TRACK_MINIMUM_ASPECT_RATIO,
	TRACK_VIEWBOX_HEIGHT,
} from '../constant/physics'

/**
 * Computes responsive SVG viewBox dimensions and vehicle horizontal screen anchor
 * so portrait viewports zoom out smoothly without clipping hills or obstacles.
 */
export function useTrackViewport(stageReference: Ref<HTMLElement | null>) {
	const {aspectRatio: rawViewportAspectRatio} = useStageBounds(stageReference)

	const viewportAspectRatio = computed(() =>
		Math.min(
			TRACK_MAXIMUM_ASPECT_RATIO,
			Math.max(TRACK_MINIMUM_ASPECT_RATIO, rawViewportAspectRatio.value),
		),
	)

	const isPortraitViewport = computed(() => viewportAspectRatio.value < 1)

	const screenAnchorRatio = computed(() =>
		isPortraitViewport.value ? CAR_PORTRAIT_SCREEN_ANCHOR_RATIO : CAR_SCREEN_ANCHOR_RATIO,
	)

	const trackViewBoxHeight = computed(() => {
		if(viewportAspectRatio.value >= 1) {
			return TRACK_VIEWBOX_HEIGHT
		}
		const portraitZoomOutFactor = Math.min(1.42, 1 / Math.max(0.62, viewportAspectRatio.value))
		return Math.round(TRACK_VIEWBOX_HEIGHT * portraitZoomOutFactor)
	})

	const trackViewBoxWidth = computed(() =>
		Math.round(trackViewBoxHeight.value * viewportAspectRatio.value),
	)

	const trackViewBoxOriginY = computed(() => -(trackViewBoxHeight.value - TRACK_VIEWBOX_HEIGHT))

	const vehicleScreenX = computed(() => trackViewBoxWidth.value * screenAnchorRatio.value)

	return {
		screenAnchorRatio,
		trackViewBoxWidth,
		trackViewBoxHeight,
		trackViewBoxOriginY,
		vehicleScreenX,
	}
}
