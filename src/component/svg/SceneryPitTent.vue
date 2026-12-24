<script setup lang="ts">
import {computed} from 'vue'
import type {BackdropCow} from '@/type/graphics'

const props = defineProps<{
	cow: BackdropCow
	canopyColor: string
	stripeColor: string
	wallColor: string
}>()

const transformAttribute = computed(() => {
	const horizontalScale = (props.cow.scale * props.cow.facingDirection).toFixed(2)
	return `translate(${props.cow.x.toFixed(1)}, ${props.cow.y.toFixed(1)}) scale(${horizontalScale}, ${props.cow.scale})`
})
</script>

<template>
	<g :transform="transformAttribute">
		<!-- Support Poles -->
		<rect x="-30" y="-28" width="5" height="30" rx="2" :fill="wallColor"/>
		<rect x="25" y="-28" width="5" height="30" rx="2" :fill="wallColor"/>

		<!-- Shaded Pit Interior -->
		<rect x="-26" y="-26" width="52" height="26" :fill="wallColor" opacity="0.28"/>

		<!-- Striped Paddock Canopy Roof -->
		<path
			d="M -36 -26 L 0 -48 L 36 -26 Z"
			:fill="canopyColor"
			:stroke="wallColor"
			stroke-width="3"
			stroke-linejoin="round"
		/>
		<polygon points="-14,-26 0,-48 14,-26" :fill="stripeColor"/>

		<!-- Roof Pennant -->
		<polygon points="0,-48 16,-54 0,-59" :fill="canopyColor"/>
	</g>
</template>
