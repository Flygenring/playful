<script setup lang="ts">
import ModalBase from '@/component/modal/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'

withDefaults(
	defineProps<{
		title: string
		closeAriaText: string
		resetText: string
		doneText: string
		titleColor?: string
	}>(),
	{
		titleColor: 'var(--color-accent-primary-dark)',
	},
)

const emit = defineEmits<{
	closed: []
	reset: []
}>()
</script>

<template>
	<ModalBase
		class="options-overlay"
		:z-index="950"
		:title="title"
		:title-color="titleColor"
		:close-aria-text="closeAriaText"
		@closed="emit('closed')"
	>
		<div class="options-list">
			<slot/>
		</div>

		<footer class="options-footer">
			<ActionTrigger variant="ghost" @activate="emit('reset')">
				{{ resetText }}
			</ActionTrigger>
			<ActionTrigger @activate="emit('closed')">
				{{ doneText }}
			</ActionTrigger>
		</footer>
	</ModalBase>
</template>

<style scoped>
.options-list {
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 0.85rem;
}

.options-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-top: 0.75rem;
	border-top: 1px solid var(--color-border-subtle);
}
</style>
