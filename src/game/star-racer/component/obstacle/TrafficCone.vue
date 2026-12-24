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
	const totalDegrees = ((props.obstacle.tiltRadians + props.obstacle.rotationRadians) * 180) / Math.PI
	return `translate(${screenX.toFixed(1)}, ${props.obstacle.worldY.toFixed(1)}) rotate(${totalDegrees.toFixed(1)})`
})
</script>

<template>
	<g :transform="transformAttribute" class="obstacle-traffic-cone">
		<!-- Flat Rectangular Base Plate -->
		<rect
			x="-26"
			y="-9"
			width="52"
			height="9"
			rx="4"
			:fill="STAR_RACER_PALETTE.coneFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.25"
			stroke-linejoin="round"
		/>

		<!-- Orange Cone Body -->
		<path
			d="M -18 -9 L -7 -50 Q 0 -55 7 -50 L 18 -9 Z"
			:fill="STAR_RACER_PALETTE.coneFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.25"
			stroke-linejoin="round"
		/>

		<!-- White Reflective Stripe -->
		<polygon
			points="-14,-23 14,-23 11,-35 -11,-35"
			:fill="STAR_RACER_PALETTE.coneStripe"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.5"
			stroke-linejoin="round"
		/>
	</g>
</template>

