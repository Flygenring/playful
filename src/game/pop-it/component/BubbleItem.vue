<script setup lang="ts">
import type {BubbleEntity} from '../types'

defineProps<{
	bubble: BubbleEntity
}>()
</script>

<template>
	<div class="bubble-entity" :style="{
			width: `${bubble.radius * 2}px`,
			height: `${bubble.radius * 2.55}px`,
			transform: `translate3d(${bubble.x - bubble.radius}px, ${bubble.y - bubble.radius}px, 0)`,
		}"
	>
		<svg viewBox="0 0 100 100" class="bubble-svg">
			<circle
				cx="50"
				cy="50"
				r="44"
				fill="rgba(255, 255, 255, 0.28)"
				stroke="#ffffff"
				stroke-width="4"
			/>
			<path
				d="M 28 34 A 26 26 0 0 1 54 22"
				fill="none"
				stroke="#ffffff"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<circle cx="68" cy="68" r="4.5" fill="#ffffff" opacity="0.85"/>
		</svg>
	</div>
</template>

<style scoped>
.bubble-entity {
	position: absolute;
	top: 0;
	left: 0;
	pointer-events: none;
	will-change: transform;
}

.bubble-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}
</style>
