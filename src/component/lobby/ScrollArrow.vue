<script setup lang="ts">
import DirectionArrow from '@/component/svg/DirectionArrow.vue'
import type {ScrollArrowProps} from '@/type/lobby'

withDefaults(defineProps<ScrollArrowProps>(), {
	disabled: false,
})

const emit = defineEmits<{
	activate: []
}>()
</script>

<template>
	<button
		type="button"
		class="scroll-arrow"
		:class="[`direction-${direction}`, { 'is-disabled': disabled }]"
		:disabled="disabled"
		@click="emit('activate')"
	>
		<DirectionArrow :direction="direction"/>
	</button>
</template>

<style scoped>
.scroll-arrow {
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

.scroll-arrow:not(.is-disabled):hover {
	transform: scale(1.06);
}

.scroll-arrow:not(.is-disabled):active {
	transform: scale(0.92) translateY(3px);
}

.scroll-arrow.is-disabled {
	opacity: 0.28;
	cursor: default;
}
</style>
