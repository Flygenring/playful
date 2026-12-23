<script setup lang="ts">
import {computed} from 'vue'
import type {BackdropTree} from '@/type/graphics'

const props = withDefaults(
	defineProps<{
		tree: BackdropTree
		trunkColor: string
		canopyColor: string
		variant?: 'midground' | 'foreground'
	}>(),
	{
		variant: 'midground',
	},
)

const transformAttribute = computed(
	() => `translate(${props.tree.x.toFixed(1)}, ${props.tree.y.toFixed(1)}) scale(${props.tree.scale})`,
)
</script>

<template>
	<g v-if="variant === 'foreground'" :transform="transformAttribute">
		<rect x="-8" y="-52" width="16" height="54" rx="5" :fill="trunkColor"/>
		<circle cx="-24" cy="-64" r="24" :fill="canopyColor"/>
		<circle cx="24" cy="-64" r="24" :fill="canopyColor"/>
		<circle cx="0" cy="-86" r="31" :fill="canopyColor"/>
	</g>
	<g v-else :transform="transformAttribute">
		<rect x="-7" y="-46" width="14" height="48" rx="4" :fill="trunkColor"/>
		<circle cx="-22" cy="-58" r="22" :fill="canopyColor"/>
		<circle cx="22" cy="-58" r="22" :fill="canopyColor"/>
		<circle cx="0" cy="-78" r="28" :fill="canopyColor"/>
	</g>
</template>

