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
	const renderY = props.obstacle.worldY + props.obstacle.offsetY
	const totalDegrees = ((props.obstacle.tiltRadians + props.obstacle.rotationRadians) * 180) / Math.PI
	return `translate(${screenX.toFixed(1)}, ${renderY.toFixed(1)}) rotate(${totalDegrees.toFixed(1)})`
})
</script>

<template>
	<g :transform="transformAttribute" class="obstacle-oil-drum">
		<!-- Cylindrical Steel Oil Drum Body -->
		<rect
			x="-21"
			y="-52"
			width="42"
			height="52"
			rx="5"
			:fill="STAR_RACER_PALETTE.drumFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.5"
			stroke-linejoin="round"
		/>

		<!-- Yellow Hazard Centre Band -->
		<rect
			x="-20"
			y="-33"
			width="40"
			height="14"
			:fill="STAR_RACER_PALETTE.drumStripe"
		/>

		<!-- Raised Rolling Ribs & Top/Bottom Rims -->
		<line
			x1="-23"
			y1="-48"
			x2="23"
			y2="-48"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linecap="round"
		/>
		<line
			x1="-23"
			y1="-34"
			x2="23"
			y2="-34"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4"
			stroke-linecap="round"
		/>
		<line
			x1="-23"
			y1="-18"
			x2="23"
			y2="-18"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4"
			stroke-linecap="round"
		/>
		<line
			x1="-23"
			y1="-3"
			x2="23"
			y2="-3"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linecap="round"
		/>

		<!-- Subtle Glossy Sheen -->
		<line
			x1="-12"
			y1="-44"
			x2="-12"
			y2="-8"
			stroke="#ffffff"
			stroke-width="3"
			stroke-linecap="round"
			opacity="0.45"
		/>
	</g>
</template>
