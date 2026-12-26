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
	<g :transform="transformAttribute" class="obstacle-dirt-ramp">
		<!-- Main Packed-Mud Jump Mound Matching the Bell-Curve Physics -->
		<path
			d="M -56 4 C -62 -52, -46 -144, 0 -144 C 46 -144, 62 -52, 56 4 Z"
			:fill="STAR_RACER_PALETTE.dirtRampFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linejoin="round"
		/>

		<!-- Warm Top Soil Crest Rim -->
		<path
			d="M -38 -94 C -28 -126, -16 -140, 0 -140 C 16 -140, 28 -126, 38 -94 C 20 -106, -20 -106, -38 -94 Z"
			:fill="STAR_RACER_PALETTE.dirtRampHighlight"
		/>

		<!-- Heavy Timber Launch Plank on the Take-Off Face -->
		<path
			d="M -48 -18 C -46 -64, -34 -128, -4 -140 L 2 -130 C -22 -116, -34 -60, -36 -14 Z"
			:fill="STAR_RACER_PALETTE.dirtRampPlank"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.25"
			stroke-linejoin="round"
		/>

		<!-- Timber Plank Bolts -->
		<circle cx="-39" cy="-32" r="2.5" :fill="STAR_RACER_PALETTE.carBorder"/>
		<circle cx="-31" cy="-76" r="2.5" :fill="STAR_RACER_PALETTE.carBorder"/>
		<circle cx="-16" cy="-118" r="2.5" :fill="STAR_RACER_PALETTE.carBorder"/>

		<!-- Packed Mud Contours & Pebbles -->
		<path
			d="M -22 -36 Q 10 -44 38 -32 M -16 -68 Q 14 -76 34 -64"
			fill="none"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3"
			stroke-linecap="round"
			opacity="0.35"
		/>
		<circle cx="14" cy="-20" r="4" :fill="STAR_RACER_PALETTE.dirtRampHighlight"/>
		<circle cx="30" cy="-48" r="3.5" :fill="STAR_RACER_PALETTE.dirtRampHighlight"/>
		<circle cx="8" cy="-84" r="3.5" :fill="STAR_RACER_PALETTE.dirtRampHighlight"/>
	</g>
</template>
