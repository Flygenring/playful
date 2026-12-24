<script setup lang="ts">
import {computed} from 'vue'
import type {BackdropTree} from '@/type/graphics'

const props = withDefaults(
	defineProps<{
		tree: BackdropTree
		poleColor: string
		primaryColor: string
		secondaryColor?: string
		variant?: 'midground' | 'foreground'
	}>(),
	{
		secondaryColor: '#ffffff',
		variant: 'midground',
	},
)

const transformAttribute = computed(() => {
	const scaleFactor = props.variant === 'foreground' ? props.tree.scale * 1.12 : props.tree.scale
	return `translate(${props.tree.x.toFixed(1)}, ${props.tree.y.toFixed(1)}) scale(${scaleFactor.toFixed(2)})`
})
</script>

<template>
	<g :transform="transformAttribute">
		<!-- Flagpole -->
		<rect x="-4" y="-88" width="8" height="90" rx="4" :fill="poleColor"/>
		<circle cx="0" cy="-91" r="6" :fill="primaryColor"/>

		<!-- Waving Checkered Racing Pennant -->
		<path
			d="M 4 -86 Q 26 -92 48 -82 L 48 -54 Q 26 -64 4 -58 Z"
			:fill="secondaryColor"
			:stroke="poleColor"
			stroke-width="3"
			stroke-linejoin="round"
		/>
		<rect x="6" y="-84" width="13" height="12" :fill="primaryColor"/>
		<rect x="32" y="-82" width="13" height="12" :fill="primaryColor"/>
		<rect x="19" y="-71" width="13" height="12" :fill="primaryColor"/>
	</g>
</template>
