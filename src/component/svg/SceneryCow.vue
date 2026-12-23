<script setup lang="ts">
import {computed} from 'vue'
import type {BackdropCow} from '@/type/graphics'

const props = defineProps<{
	cow: BackdropCow
	bodyColor: string
	spotColor: string
	muzzleColor: string
}>()

const transformAttribute = computed(() => {
	const horizontalScale = (props.cow.scale * props.cow.facingDirection).toFixed(2)
	return `translate(${props.cow.x.toFixed(1)}, ${props.cow.y.toFixed(1)}) scale(${horizontalScale}, ${props.cow.scale})`
})
</script>

<template>
	<g :transform="transformAttribute">
		<path
			d="M -26 -24 Q -35 -20 -33 -10"
			fill="none"
			:stroke="spotColor"
			stroke-width="2.5"
			stroke-linecap="round"
		/>
		<rect x="-18" y="-12" width="5.5" height="14" rx="2.5" :fill="bodyColor"/>
		<rect x="-8" y="-12" width="5.5" height="14" rx="2.5" :fill="bodyColor"/>
		<rect x="8" y="-12" width="5.5" height="14" rx="2.5" :fill="bodyColor"/>
		<rect x="17" y="-12" width="5.5" height="14" rx="2.5" :fill="bodyColor"/>
		<rect x="-26" y="-34" width="50" height="26" rx="13" :fill="bodyColor"/>
		<circle cx="-10" cy="-24" r="7" :fill="spotColor"/>
		<circle cx="6" cy="-18" r="5.5" :fill="spotColor"/>
		<circle cx="25" cy="-26" r="12" :fill="bodyColor"/>
		<ellipse cx="18" cy="-35" rx="4.5" ry="2.5" transform="rotate(-25 18 -35)" :fill="spotColor"/>
		<ellipse cx="32" cy="-23" rx="7.5" ry="5.5" :fill="muzzleColor"/>
		<circle cx="25" cy="-29" r="2" :fill="spotColor"/>
	</g>
</template>
