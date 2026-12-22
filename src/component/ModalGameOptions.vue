<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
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
		titleColor: '#0369a1',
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
		:aria-label="title"
		@closed="emit('closed')"
	>
		<header class="options-header">
			<h2 class="options-title" :style="{color: titleColor}">{{ title }}</h2>
			<button
				type="button"
				class="dismiss-action"
				:aria-label="closeAriaText"
				@click="emit('closed')"
			>
				✕
			</button>
		</header>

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
.options-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-bottom: 0.75rem;
	border-bottom: 1px solid #e2e8f0;
}

.options-title {
	margin: 0;
	font-size: 1.25rem;
	font-weight: 800;
}

.dismiss-action {
	width: 2.25rem;
	height: 2.25rem;
	border: none;
	border-radius: 999px;
	background: #f1f5f9;
	color: #475569;
	font-weight: 800;
	cursor: pointer;
}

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
	border-top: 1px solid #e2e8f0;
}
</style>
