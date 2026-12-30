<script setup lang="ts">
import {onMounted, onUnmounted} from 'vue'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'

const props = withDefaults(
	defineProps<{
		dismissible?: boolean
		maxWidth?: string
		zIndex?: number
		title?: string
		titleColor?: string
		closeAriaText?: string
	}>(),
	{
		dismissible: true,
		maxWidth: '28rem',
		zIndex: 1000,
		title: undefined,
		titleColor: 'var(--color-text-primary)',
		closeAriaText: undefined,
	},
)

const emit = defineEmits<{
	closed: []
}>()

const {registerOpenModal, unregisterOpenModal} = useParentalSession()

function dismissOnBackdropTap(): void {
	if(props.dismissible) {
		emit('closed')
	}
}

function dismissOnEscapeKey(event: KeyboardEvent): void {
	if(props.dismissible && event.key === 'Escape') {
		emit('closed')
	}
}

onMounted(() => {
	registerOpenModal()
	window.addEventListener('keydown', dismissOnEscapeKey)
})

onUnmounted(() => {
	unregisterOpenModal()
	window.removeEventListener('keydown', dismissOnEscapeKey)
})
</script>

<template>
	<div
		class="modal-overlay"
		role="dialog"
		aria-modal="true"
		:aria-label="title"
		:style="{zIndex}"
		@click.self="dismissOnBackdropTap"
	>
		<div class="modal-card" :style="{maxWidth}">
			<header v-if="title" class="modal-header">
				<div class="modal-title-group">
					<h2 class="modal-title" :style="{color: titleColor}">{{ title }}</h2>
					<slot name="header-extra"/>
				</div>
				<button
					v-if="dismissible"
					type="button"
					class="dismiss-action"
					:aria-label="closeAriaText"
					@click="emit('closed')"
				>
					✕
				</button>
			</header>
			<slot/>
		</div>
	</div>
</template>

<style scoped>
.modal-overlay {
	position: fixed;
	inset: 0;
	pointer-events: auto;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1rem;
	background: var(--color-overlay-backdrop);
}

.modal-card {
	width: 100%;
	max-height: 90dvh;
	padding: 1.15rem 1.25rem;
	border-radius: 0.25rem;
	background: var(--color-surface-primary);
	color: var(--color-text-primary);
	display: flex;
	flex-direction: column;
	gap: 0.85rem;
	overflow: hidden;
	box-shadow: var(--shadow-modal);
}

.modal-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	padding-bottom: 0.65rem;
	border-bottom: 1px solid var(--color-border-subtle);
}

.modal-title-group {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 0.45rem 0.65rem;
	min-width: 0;
}

.modal-title {
	margin: 0;
	font-size: 1.22rem;
	font-weight: 800;
}

.dismiss-action {
	flex-shrink: 0;
	width: 2.1rem;
	height: 2.1rem;
	border: none;
	border-radius: 999px;
	background: var(--color-surface-secondary);
	color: var(--color-text-secondary);
	font-size: 0.95rem;
	font-weight: 800;
	cursor: pointer;
}

@media (max-width: 520px) {
	.modal-overlay {
		padding: 0.65rem;
	}

	.modal-card {
		padding: 0.95rem 1rem;
		gap: 0.75rem;
	}
}
</style>
