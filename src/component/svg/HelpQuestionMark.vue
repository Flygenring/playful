<script setup lang="ts">
import {LOBBY_HELP_PALETTE} from '@/constant/color/palette'
</script>

<template>
	<svg class="help-icon-svg" viewBox="0 0 112 112" aria-hidden="true">
		<g transform="rotate(9 56 56)">
			<!-- Chunky Cartoon Drop Shadow -->
			<g transform="translate(4, 6)" fill="rgba(15, 23, 42, 0.28)">
				<path
					d="M 33 41 C 30 16 83 14 82 42 C 81 58 60 60 60 72"
					fill="none"
					stroke="rgba(15, 23, 42, 0.28)"
					stroke-width="26"
					stroke-linecap="round"
				/>
				<circle cx="60" cy="94" r="13"/>
			</g>

			<!-- Bold Cartoon Outline -->
			<path
				d="M 33 41 C 30 16 83 14 82 42 C 81 58 60 60 60 72"
				fill="none"
				:stroke="LOBBY_HELP_PALETTE.bodyBorder"
				stroke-width="26"
				stroke-linecap="round"
			/>
			<circle
				cx="60"
				cy="94"
				r="13"
				:fill="LOBBY_HELP_PALETTE.bodyBorder"
			/>

			<!-- Bright Cartoon Fill -->
			<path
				d="M 33 41 C 30 16 83 14 82 42 C 81 58 60 60 60 72"
				fill="none"
				:stroke="LOBBY_HELP_PALETTE.bodyFill"
				stroke-width="15"
				stroke-linecap="round"
			/>
			<circle
				cx="60"
				cy="94"
				r="7.5"
				:fill="LOBBY_HELP_PALETTE.bodyFill"
			/>

			<!-- Glossy Specular Shine -->
			<path
				d="M 38 33 C 39 22 57 19 67 24"
				fill="none"
				:stroke="LOBBY_HELP_PALETTE.bodyHighlight"
				stroke-width="4.5"
				stroke-linecap="round"
			/>
			<circle
				cx="57.5"
				cy="91.5"
				r="2.5"
				:fill="LOBBY_HELP_PALETTE.bodyHighlight"
			/>
		</g>
	</svg>
</template>

<style scoped>
.help-icon-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}
</style>
