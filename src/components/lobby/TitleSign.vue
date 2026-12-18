<script setup lang="ts">
export interface WoodenTitleSignProps {
	title: string
}

defineProps<WoodenTitleSignProps>()
</script>

<template>
	<div class="wooden-sign-wrapper">
		<svg
			class="wooden-sign-svg"
			viewBox="0 0 340 130"
			role="img"
			:aria-label="title"
		>
			<!-- Hanging Ropes -->
			<line x1="64" y1="0" x2="64" y2="34" stroke="#92400e" stroke-width="6" stroke-linecap="round" />
			<line x1="276" y1="0" x2="276" y2="34" stroke="#92400e" stroke-width="6" stroke-linecap="round" />

			<!-- Drop Shadow -->
			<rect x="14" y="34" width="316" height="84" rx="18" fill="rgba(15, 23, 42, 0.22)" />

			<!-- Main Wooden Plank -->
			<rect x="10" y="28" width="316" height="84" rx="18" fill="#d97706" stroke="#78350f" stroke-width="5" />

			<!-- Inner Wood Highlight -->
			<rect x="18" y="36" width="300" height="68" rx="12" fill="#f59e0b" />

			<!-- Subtle Wood Grain Lines -->
			<path
				d="M 34 52 Q 110 46 190 54 T 298 50"
				fill="none"
				stroke="#d97706"
				stroke-width="3"
				stroke-linecap="round"
				opacity="0.55"
			/>
			<path
				d="M 42 90 Q 140 96 220 88 T 292 92"
				fill="none"
				stroke="#d97706"
				stroke-width="3"
				stroke-linecap="round"
				opacity="0.55"
			/>

			<!-- Corner Brass Rivets -->
			<circle cx="34" cy="48" r="6" fill="#fef08a" stroke="#78350f" stroke-width="2.5" />
			<circle cx="302" cy="48" r="6" fill="#fef08a" stroke="#78350f" stroke-width="2.5" />
			<circle cx="34" cy="92" r="6" fill="#fef08a" stroke="#78350f" stroke-width="2.5" />
			<circle cx="302" cy="92" r="6" fill="#fef08a" stroke="#78350f" stroke-width="2.5" />

			<!-- Sign Title Typography -->
			<text
				x="168"
				y="81"
				text-anchor="middle"
				fill="#ffffff"
				stroke="#78350f"
				stroke-width="5"
				paint-order="stroke"
				font-size="38"
				font-weight="800"
				letter-spacing="1.5"
			>
				{{ title }}
			</text>
		</svg>
	</div>
</template>

<style scoped>
.wooden-sign-wrapper {
	width: clamp(13rem, 26vw, 19.5rem);
	user-select: none;
	pointer-events: none;
}

.wooden-sign-svg {
	display: block;
	width: 100%;
	height: auto;
	overflow: visible;
}
</style>
