<script setup lang="ts">
import {LOBBY_GEAR_PALETTE} from '@/constant/color/palette'
</script>

<template>
	<svg class="gear-icon-svg" viewBox="0 0 112 112" aria-hidden="true">
		<!-- Chunky Cartoon Drop Shadow -->
		<g transform="translate(3, 6)" fill="rgba(15, 23, 42, 0.28)">
			<rect x="44" y="10" width="24" height="92" rx="10"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(60 56 56)"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(120 56 56)"/>
			<circle cx="56" cy="56" r="34"/>
		</g>

		<!-- Dark Cartoon Outline Layer -->
		<g
			:fill="LOBBY_GEAR_PALETTE.bodyBorder"
			:stroke="LOBBY_GEAR_PALETTE.bodyBorder"
			stroke-width="11"
			stroke-linejoin="round"
		>
			<rect x="44" y="10" width="24" height="92" rx="10"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(60 56 56)"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(120 56 56)"/>
			<circle cx="56" cy="56" r="34"/>
		</g>

		<!-- Main Gear Body Fill -->
		<g :fill="LOBBY_GEAR_PALETTE.bodyFill">
			<rect x="44" y="10" width="24" height="92" rx="10"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(60 56 56)"/>
			<rect x="44" y="10" width="24" height="92" rx="10" transform="rotate(120 56 56)"/>
			<circle cx="56" cy="56" r="34"/>
		</g>

		<!-- Inner Rim Ring -->
		<circle
			cx="56"
			cy="56"
			r="24"
			fill="none"
			:stroke="LOBBY_GEAR_PALETTE.bodyHighlight"
			stroke-width="4.5"
			opacity="0.7"
		/>

		<!-- Glossy Cartoon Specular Shine -->
		<path
			d="M 33 36 A 30 30 0 0 1 64 26"
			fill="none"
			:stroke="LOBBY_GEAR_PALETTE.bodyHighlight"
			stroke-width="5.5"
			stroke-linecap="round"
		/>

		<!-- Centre Axle Hole -->
		<circle
			cx="56"
			cy="56"
			r="14"
			:fill="LOBBY_GEAR_PALETTE.hubFill"
			:stroke="LOBBY_GEAR_PALETTE.bodyBorder"
			stroke-width="6"
		/>
	</svg>
</template>

<style scoped>
.gear-icon-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
	margin-top: 0.15rem;
}
</style>
