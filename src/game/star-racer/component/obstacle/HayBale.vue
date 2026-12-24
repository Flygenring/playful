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
	<g :transform="transformAttribute" class="obstacle-hay-bale">
		<!-- Crisp Rectangular Straw Bale Body -->
		<rect
			x="-29"
			y="-46"
			width="58"
			height="46"
			rx="2"
			:fill="STAR_RACER_PALETTE.hayFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.5"
			stroke-linejoin="round"
		/>

		<!-- Matte Straw Texture Flecks -->
		<path
			d="M -23 -36 L -17 -35 M -6 -32 L 4 -34 M 17 -37 L 23 -35 M -22 -20 L -16 -22 M -4 -17 L 5 -16 M 17 -21 L 24 -19 M -21 -9 L -15 -10 M -3 -8 L 6 -9 M 18 -10 L 23 -8"
			fill="none"
			:stroke="STAR_RACER_PALETTE.hayBinding"
			stroke-width="2.2"
			stroke-linecap="round"
			opacity="0.7"
		/>

		<!-- Twin Binding Twine Straps -->
		<line
			x1="-13"
			y1="-45"
			x2="-13"
			y2="-1"
			:stroke="STAR_RACER_PALETTE.hayBinding"
			stroke-width="3.5"
		/>
		<line
			x1="13"
			y1="-45"
			x2="13"
			y2="-1"
			:stroke="STAR_RACER_PALETTE.hayBinding"
			stroke-width="3.5"
		/>
	</g>
</template>
