<script setup lang="ts">
import {OVERLAY_PALETTE} from '@/constant/color/palette'
</script>

<template>
	<svg viewBox="0 0 100 100" class="resume-play-svg" aria-hidden="true">
		<polygon
			points="38,24 78,50 38,76"
			fill="#ffffff"
			:stroke="OVERLAY_PALETTE.resumeTriangleStroke"
			stroke-width="6"
			stroke-linejoin="round"
		/>
	</svg>
</template>

<style scoped>
.resume-play-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
	filter: drop-shadow(0 4px 0 rgba(15, 23, 42, 0.24));
}
</style>
