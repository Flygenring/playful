<script setup lang="ts">
import {computed} from 'vue'
import {STAR_RACER_PALETTE} from '../../constant/palette'
import type {TrackObstacle} from '../../types'

const props = defineProps<{
	obstacle: TrackObstacle
	cameraWorldX: number
}>()

const transformAttribute = computed(() => {
	const screenX = props.obstacle.worldX - props.cameraWorldX
	const degrees = (props.obstacle.tiltRadians * 180) / Math.PI
	return `translate(${screenX.toFixed(1)}, ${props.obstacle.worldY.toFixed(1)}) rotate(${degrees.toFixed(2)})`
})
</script>

<template>
	<g :transform="transformAttribute" class="obstacle-tyre-mound">
		<!-- Tall Rounded Bell-Shaped Tyre Stack -->
		<path
			d="M -56 4 C -62 -52, -46 -144, 0 -144 C 46 -144, 62 -52, 56 4 Z"
			:fill="STAR_RACER_PALETTE.tyreFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linejoin="round"
		/>

		<!-- Stacked Tyre Rib Contours -->
		<path
			d="M -48 -26 Q 0 -36 48 -26"
			fill="none"
			:stroke="STAR_RACER_PALETTE.tyreHighlight"
			stroke-width="6"
			stroke-linecap="round"
		/>
		<path
			d="M -44 -58 Q 0 -68 44 -58"
			fill="none"
			:stroke="STAR_RACER_PALETTE.tyreHighlight"
			stroke-width="6"
			stroke-linecap="round"
		/>
		<path
			d="M -36 -90 Q 0 -100 36 -90"
			fill="none"
			:stroke="STAR_RACER_PALETTE.tyreHighlight"
			stroke-width="5.5"
			stroke-linecap="round"
		/>
		<path
			d="M -24 -120 Q 0 -128 24 -120"
			fill="none"
			:stroke="STAR_RACER_PALETTE.tyreHighlight"
			stroke-width="5"
			stroke-linecap="round"
		/>

		<!-- Red & White Racing Kerb Accent Stripes -->
		<line
			x1="-26"
			y1="-26"
			x2="-18"
			y2="-33"
			:stroke="STAR_RACER_PALETTE.carBody"
			stroke-width="5"
			stroke-linecap="round"
		/>
		<line
			x1="0"
			y1="-60"
			x2="0"
			y2="-68"
			:stroke="STAR_RACER_PALETTE.coneStripe"
			stroke-width="5"
			stroke-linecap="round"
		/>
		<line
			x1="26"
			y1="-90"
			x2="18"
			y2="-97"
			:stroke="STAR_RACER_PALETTE.carBody"
			stroke-width="5"
			stroke-linecap="round"
		/>
	</g>
</template>
