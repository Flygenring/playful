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
	background: var(--color-accent-primary);
	color: var(--color-surface-primary);
}

.variant-secondary {
	background: var(--color-surface-secondary);
	color: var(--color-text-secondary);
}

.variant-outline {
	border-color: var(--color-border-control);
	background: var(--color-surface-primary);
	color: var(--color-text-primary);
}

.variant-ghost {
	min-height: auto;
	padding: 0.35rem 0.5rem;
	background: transparent;
	color: var(--color-text-muted);
}
</style>
