<script setup lang="ts">
import SlidersIcon from '@/component/svg/SlidersIcon.vue'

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
		<span class="sliders-icon-slot">
			<SlidersIcon/>
		</span>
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

.sliders-icon-slot {
	width: 1.35rem;
	height: 1.35rem;
	display: inline-flex;
}
</style>
