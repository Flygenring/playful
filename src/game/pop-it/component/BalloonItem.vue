<script setup lang="ts">
import type {BalloonEntity} from '../types'

defineProps<{
	balloon: BalloonEntity
}>()
</script>

<template>
	<div class="balloon-entity" :style="{
			width: `${balloon.radius * 2}px`,
			height: `${balloon.radius * 2.55}px`,
			transform: `translate3d(${balloon.x - balloon.radius}px, ${balloon.y - balloon.radius}px, 0)`,
		}"
	>
		<svg viewBox="0 0 120 154" class="balloon-svg">
			<!-- Curly String -->
			<path
				d="M 60 112 Q 48 126 62 136 T 58 152"
				fill="none"
				stroke="#ffffff"
				stroke-width="4.5"
				stroke-linecap="round"
			/>

			<!-- Balloon Knot -->
			<polygon
				points="53,112 67,112 60,102"
				:fill="balloon.color.fill"
				:stroke="balloon.color.border"
				stroke-width="4"
				stroke-linejoin="round"
			/>

			<!-- Main Balloon Body -->
			<ellipse
				cx="60"
				cy="56"
				rx="46"
				ry="52"
				:fill="balloon.color.fill"
				:stroke="balloon.color.border"
				stroke-width="5.5"
			/>

			<!-- Visible Confetti Dots Inside Balloon -->
			<circle
				v-for="(dot, index) in balloon.confettiDots"
				:key="index"
				:cx="60 + (dot.offsetX / balloon.radius) * 42"
				:cy="56 + (dot.offsetY / balloon.radius) * 46"
				r="4"
				:fill="dot.color"
				opacity="0.88"
			/>

			<!-- Glossy Specular Highlight -->
			<path
				d="M 34 32 C 36 20 46 14 54 14"
				fill="none"
				:stroke="balloon.color.highlight"
				stroke-width="6"
				stroke-linecap="round"
			/>
		</svg>
	</div>
</template>

<style scoped>
.balloon-entity {
	position: absolute;
	top: 0;
	left: 0;
	pointer-events: none;
	will-change: transform;
}

.balloon-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
	filter: drop-shadow(0 6px 8px rgba(15, 23, 42, 0.2));
}

.balloon-entity.is-finale .balloon-svg {
	filter: drop-shadow(0 10px 16px rgba(15, 23, 42, 0.32));
}
</style>
