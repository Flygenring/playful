<script setup lang="ts">
import {LOBBY_TITLE_SIGN_PALETTE} from '@/constant/color/palette'
import type {TitleSignProps} from '@/type/lobby'

defineProps<TitleSignProps>()
</script>

<template>
	<div class="title-sign-wrapper">
		<svg
			class="title-sign-svg"
			viewBox="0 0 360 132"
			role="img"
			:aria-label="title"
		>
			<!-- Hanging Ropes Anchored to Top Edge -->
			<line
				x1="72"
				y1="0"
				x2="72"
				y2="34"
				:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
				stroke-width="6.5"
				stroke-linecap="round"
			/>
			<line
				x1="288"
				y1="0"
				x2="288"
				y2="28"
				:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
				stroke-width="6.5"
				stroke-linecap="round"
			/>

			<g transform="rotate(-2.2 180 72)">
				<!-- Chunky Ground Drop Shadow -->
				<rect
					x="16"
					y="32"
					width="330"
					height="86"
					rx="34"
					fill="rgba(15, 23, 42, 0.24)"
				/>

				<!-- Outer Sky-Blue Bouncy Frame -->
				<rect
					x="12"
					y="24"
					width="330"
					height="86"
					rx="34"
					:fill="LOBBY_TITLE_SIGN_PALETTE.frameFill"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
					stroke-width="6.5"
				/>

				<!-- Inner Cream Plaque Face -->
				<rect
					x="22"
					y="33"
					width="310"
					height="68"
					rx="26"
					:fill="LOBBY_TITLE_SIGN_PALETTE.faceFill"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
					stroke-width="4"
				/>

				<!-- Top Specular Gloss -->
				<path
					d="M 48 29 L 138 29"
					fill="none"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.frameHighlight"
					stroke-width="4.5"
					stroke-linecap="round"
				/>

				<!-- Left & Right Playful Pennant Flags -->
				<polygon
					points="42,24 62,24 52,41"
					:fill="LOBBY_TITLE_SIGN_PALETTE.pennantCoral"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
					stroke-width="3.5"
					stroke-linejoin="round"
				/>
				<polygon
					points="298,24 318,24 308,41"
					:fill="LOBBY_TITLE_SIGN_PALETTE.pennantMint"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.frameBorder"
					stroke-width="3.5"
					stroke-linejoin="round"
				/>

				<!-- Left Golden Star Badge -->
				<polygon
					transform="translate(34, 67) rotate(-10) scale(0.76)"
					points="0,-24 7,-8 24,-6 11,6 15,23 0,14 -15,23 -11,6 -24,-6 -7,-8"
					:fill="LOBBY_TITLE_SIGN_PALETTE.starFill"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.starBorder"
					stroke-width="5"
					stroke-linejoin="round"
				/>

				<!-- Right Golden Star Badge -->
				<polygon
					transform="translate(326, 67) rotate(12) scale(0.76)"
					points="0,-24 7,-8 24,-6 11,6 15,23 0,14 -15,23 -11,6 -24,-6 -7,-8"
					:fill="LOBBY_TITLE_SIGN_PALETTE.starFill"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.starBorder"
					stroke-width="5"
					stroke-linejoin="round"
				/>

				<!-- Bouncy Title Typography -->
				<text
					x="180"
					y="82"
					text-anchor="middle"
					:fill="LOBBY_TITLE_SIGN_PALETTE.textFill"
					:stroke="LOBBY_TITLE_SIGN_PALETTE.textStroke"
					stroke-width="7.5"
					stroke-linejoin="round"
					paint-order="stroke"
					font-size="42"
					font-weight="700"
					letter-spacing="7"
				>
					{{ title }}
				</text>
			</g>
		</svg>
	</div>
</template>

<style scoped>
.title-sign-wrapper {
	width: clamp(13.5rem, 27vw, 20.5rem);
	user-select: none;
	pointer-events: none;
}

.title-sign-svg {
	display: block;
	width: 100%;
	height: auto;
	overflow: visible;
}
</style>
