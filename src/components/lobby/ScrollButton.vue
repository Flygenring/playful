<script setup lang="ts">export interface ScrollButtonProps {
	direction: 'up' | 'down'
	disabled?: boolean
}

withDefaults(defineProps<ScrollButtonProps>(), {
	disabled: false,
})

const emit = defineEmits<{
	activate: []
}>()

</script>

<template>
	<button
		type="button"
		class="cartoon-arrow-button"
		:class="[`direction-${direction}`, { 'is-disabled': disabled }]"
		:disabled="disabled"
		@click="emit('activate')"
	>
		<svg class="arrow-svg" viewBox="0 0 180 96" aria-hidden="true">
			<g :transform="direction === 'down' ? 'translate(0, 96) scale(1, -1)' : undefined">
				<!-- Chunky Ground Drop Shadow -->
				<path
					d="M 90 16 L 160 64 Q 168 70 160 78 L 130 78 L 130 88 Q 130 94 122 94 L 58 94 Q 50 94 50 88 L 50 78 L 20 78 Q 12 70 20 64 Z"
					fill="rgba(15, 23, 42, 0.26)"
				/>

				<!-- Main Cartoon Arrow Body -->
				<path
					d="M 90 8 L 160 56 Q 168 62 160 70 L 130 70 L 130 80 Q 130 86 122 86 L 58 86 Q 50 86 50 80 L 50 70 L 20 70 Q 12 62 20 56 Z"
					fill="#facc15"
					stroke="#78350f"
					stroke-width="7"
					stroke-linejoin="round"
				/>

				<!-- Bright Inner Top Highlight -->
				<path
					d="M 90 17 L 146 56 L 122 56 L 122 76 L 58 76 L 58 56 L 34 56 Z"
					fill="#fef08a"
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
	</button>
</template>

<style scoped>
.cartoon-arrow-button {
	flex-shrink: 0;
	width: clamp(5.75rem, 13vw, 8.5rem);
	height: clamp(3.25rem, 7.5vh, 4.75rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 160ms ease;
}

.cartoon-arrow-button:not(.is-disabled):hover {
	transform: scale(1.06);
}

.cartoon-arrow-button:not(.is-disabled):active {
	transform: scale(0.92) translateY(3px);
}

.cartoon-arrow-button.is-disabled {
	opacity: 0.28;
	cursor: default;
}

.arrow-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}
</style>
