<script setup lang="ts">
import type {ActionVariant} from '@/type/control'

withDefaults(
	defineProps<{
		variant?: ActionVariant
		type?: 'button' | 'submit'
		disabled?: boolean
		ariaPressed?: boolean
	}>(),
	{
		variant: 'primary',
		type: 'button',
		disabled: false,
		ariaPressed: undefined,
	},
)

const emit = defineEmits<{
	activate: [event: MouseEvent]
}>()

function triggerAction(event: MouseEvent): void {
	emit('activate', event)
}
</script>

<template>
	<button
		:type="type"
		class="action-trigger"
		:class="`variant-${variant}`"
		:disabled="disabled"
		:aria-pressed="ariaPressed"
		@click="triggerAction"
	>
		<slot/>
	</button>
</template>

<style scoped>
.action-trigger {
	min-height: 2.75rem;
	padding: 0 1.25rem;
	border: 2px solid transparent;
	border-radius: 0.75rem;
	font-size: 0.96rem;
	font-weight: 700;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 120ms ease, background-color 140ms ease, border-color 140ms ease;
}

.action-trigger:active:not(:disabled) {
	transform: scale(0.97);
}

.action-trigger:disabled {
	opacity: 0.45;
	cursor: default;
}

.variant-primary {
	background: #0284c7;
	color: #ffffff;
}

.variant-secondary {
	background: #f1f5f9;
	color: #334155;
}

.variant-outline {
	border-color: #cbd5e1;
	background: #ffffff;
	color: #0f172a;
}

.variant-ghost {
	min-height: auto;
	padding: 0.35rem 0.5rem;
	background: transparent;
	color: #64748b;
}
</style>
