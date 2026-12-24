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
	<g :transform="transformAttribute" class="obstacle-haystack">
		<!-- Tall Rounded Bell-Shaped Haystack -->
		<path
			d="M -56 4 C -62 -52, -46 -144, 0 -144 C 46 -144, 62 -52, 56 4 Z"
			:fill="STAR_RACER_PALETTE.hayFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.25"
			stroke-linejoin="round"
		/>

		<!-- Warm Straw Layer Contours -->
		<path
			d="M -42 -36 Q 0 -46 42 -36 M -36 -76 Q 0 -86 36 -76 M -24 -112 Q 0 -120 24 -112"
			fill="none"
			:stroke="STAR_RACER_PALETTE.hayBinding"
			stroke-width="3.25"
			stroke-linecap="round"
			opacity="0.75"
		/>

		<!-- Subtle Vertical Straw Texture Strokes -->
		<path
			d="M -24 -14 L -20 -28 M 16 -12 L 20 -26 M -16 -52 L -10 -68 M 14 -50 L 18 -66 M -6 -92 L -2 -108"
			fill="none"
			:stroke="STAR_RACER_PALETTE.hayBinding"
			stroke-width="3"
			stroke-linecap="round"
			opacity="0.8"
		/>
	</g>
</template>
