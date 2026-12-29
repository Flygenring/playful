<script setup lang="ts">
import {LOBBY_SCROLL_ARROW_PALETTE} from '@/constant/color/palette'

withDefaults(
	defineProps<{
		direction?: 'up' | 'down'
	}>(),
	{
		direction: 'up',
	},
)
</script>

<template>
	<svg class="arrow-svg" viewBox="0 0 180 96" aria-hidden="true">
		<g :transform="direction === 'down' ? 'translate(0, 96) scale(1, -1)' : undefined">
			<!-- Chunky Ground Drop Shadow -->
			<path
				d="M 90 16 L 160 64 Q 168 70 160 78 L 130 78 L 130 88 Q 130 94 122 94 L 58 94 Q 50 94 50 88 L 50 78 L 20 78 Q 12 70 20 64 Z"
				fill="rgba(15, 23, 42, 0.26)"
			/>

			<!-- Main Scroll Arrow Body -->
			<path
				d="M 90 8 L 160 56 Q 168 62 160 70 L 130 70 L 130 80 Q 130 86 122 86 L 58 86 Q 50 86 50 80 L 50 70 L 20 70 Q 12 62 20 56 Z"
				:fill="LOBBY_SCROLL_ARROW_PALETTE.bodyFill"
				:stroke="LOBBY_SCROLL_ARROW_PALETTE.bodyBorder"
				stroke-width="7"
				stroke-linejoin="round"
			/>

			<!-- Bright Inner Top Highlight -->
			<path
				d="M 90 17 L 146 56 L 122 56 L 122 76 L 58 76 L 58 56 L 34 56 Z"
				:fill="LOBBY_SCROLL_ARROW_PALETTE.bodyHighlight"
			/>

			<!-- Playful Glossy Specular Shine -->
			<path
				d="M 88 23 L 52 48"
				fill="none"
				stroke="#ffffff"
				stroke-width="6"
				stroke-linecap="round"
				opacity="0.85"
			/>
		</g>
	</svg>
</template>

<style scoped>
.arrow-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}
</style>
