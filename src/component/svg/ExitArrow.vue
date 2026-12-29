<script setup lang="ts">
import {GAME_HUD_PALETTE} from '@/constant/color/palette'
</script>

<template>
	<svg class="crooked-arrow-svg" viewBox="0 0 156 112" aria-hidden="true">
		<path
			d="M 16 54 L 66 16 Q 74 12 72 24 L 68 38 C 96 24 122 36 140 62 C 148 74 134 88 122 76 C 106 58 86 58 64 68 L 68 84 Q 70 96 60 90 L 16 62 Q 10 58 16 54 Z"
			fill="rgba(15, 23, 42, 0.3)"
		/>
		<path
			d="M 14 48 L 64 10 Q 72 6 70 18 L 66 32 C 94 18 120 30 138 56 C 146 68 132 82 120 70 C 104 52 84 52 62 62 L 66 78 Q 68 90 58 84 L 14 56 Q 8 52 14 48 Z"
			:fill="GAME_HUD_PALETTE.exitFill"
			:stroke="GAME_HUD_PALETTE.exitBorder"
			stroke-width="7"
			stroke-linejoin="round"
			stroke-linecap="round"
		/>
		<path
			d="M 28 46 L 58 23 M 74 37 C 96 28 114 36 128 54"
			fill="none"
			:stroke="GAME_HUD_PALETTE.exitHighlight"
			stroke-width="5.5"
			stroke-linecap="round"
		/>
	</svg>
</template>

<style scoped>
.crooked-arrow-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}
</style>
