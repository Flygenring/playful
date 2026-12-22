<script setup lang="ts">
withDefaults(
	defineProps<{
		borderColor?: string
		textColor?: string
	}>(),
	{
		borderColor: '#0369a1',
		textColor: '#0369a1',
	},
)

const emit = defineEmits<{
	activate: []
}>()
</script>

<template>
	<button
		type="button"
		class="options-trigger"
		:style="{
			borderColor,
			color: textColor,
		}"
		@click="emit('activate')"
		@pointerdown.stop
	>
		<svg class="sliders-icon" viewBox="0 0 24 24" aria-hidden="true">
			<line x1="4" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
			<circle cx="9" cy="6" r="2.5" fill="currentColor"/>
			<line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
			<circle cx="15" cy="12" r="2.5" fill="currentColor"/>
			<line x1="4" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
			<circle cx="10" cy="18" r="2.5" fill="currentColor"/>
		</svg>
	</button>
</template>

<style scoped>
.options-trigger {
	width: 2.65rem;
	height: 2.65rem;
	border: 3px solid #0369a1;
	border-bottom-width: 5px;
	border-radius: 999px;
	background: #ffffff;
	color: #0369a1;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.options-trigger:active {
	transform: scale(0.92) translateY(2px);
}

.sliders-icon {
	width: 1.35rem;
	height: 1.35rem;
}
</style>
