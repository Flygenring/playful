<script setup lang="ts">
import {onMounted, onUnmounted} from 'vue'
import {useParentalSession} from '@/composable/useParentalSession'

const props = withDefaults(
	defineProps<{
		dismissible?: boolean
		maxWidth?: string
		zIndex?: number
	}>(),
	{
		dismissible: true,
		maxWidth: '28rem',
		zIndex: 1000,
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
		:style="{zIndex}"
		@click.self="dismissOnBackdropTap"
	>
		<div class="modal-card" :style="{maxWidth}">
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
	background: rgba(15, 23, 42, 0.78);
}

.modal-card {
	width: 100%;
	max-height: 90dvh;
	padding: 1.15rem 1.25rem;
	border-radius: 0.25rem;
	background: #ffffff;
	color: #0f172a;
	display: flex;
	flex-direction: column;
	gap: 0.85rem;
	overflow: hidden;
	box-shadow: 0 22px 44px rgba(15, 23, 42, 0.28);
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
