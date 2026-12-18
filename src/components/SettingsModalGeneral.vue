<script setup lang="ts">
import {onMounted, onUnmounted} from 'vue'
import {useLocale} from '@/composables/useLocale'
import {useParentalSession} from '@/composables/useParentalSession'

const emit = defineEmits<{
	closed: []
}>()

const {messages} = useLocale()
const {settings} = useParentalSession()

function toggleMuteState(): void {
	settings.isMuted = !settings.isMuted
}

function dismissOnEscapeKey(event: KeyboardEvent): void {
	if(event.key === 'Escape') {
		emit('closed')
	}
}

onMounted(() => {
	window.addEventListener('keydown', dismissOnEscapeKey)
})

onUnmounted(() => {
	window.removeEventListener('keydown', dismissOnEscapeKey)
})
</script>

<template>
	<div class="settings-overlay" role="dialog" aria-modal="true" :aria-label="messages.user.settings.title" @click.self="emit('closed')">
		<div class="settings-card">
			<header class="settings-header">
				<h2 class="settings-title">{{ messages.user.settings.title }}</h2>
			</header>

			<div class="settings-list">
				<div class="setting-row">
					<span class="setting-title">{{ messages.parental.settings.soundEffects.title }}</span>
					<button type="button" class="toggle-action" :aria-pressed="!settings.isMuted" @click="toggleMuteState">
						{{ settings.isMuted ? messages.parental.settings.soundEffects.muted : messages.parental.settings.soundEffects.on }}
					</button>
				</div>

				<label class="setting-row">
					<span class="setting-text-group">
						<span class="setting-title">{{ messages.parental.settings.reducedMotion.title }}</span>
						<span class="setting-description">{{ messages.parental.settings.reducedMotion.description }}</span>
					</span>
					<input v-model="settings.reducedMotion" type="checkbox" class="setting-checkbox"/>
				</label>
			</div>

			<footer class="settings-footer">
				<button type="button" class="primary-action" @click="emit('closed')">
					{{ messages.parental.settings.close }}
				</button>
			</footer>
		</div>
	</div>
</template>

<style scoped>
.settings-overlay {
	position: fixed;
	inset: 0;
	z-index: 1000;
	pointer-events: auto;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1.5rem;
	background: rgba(15, 23, 42, 0.78);
}

.settings-card {
	width: 100%;
	max-width: 28rem;
	padding: 1.75rem;
	border-radius: 1.25rem;
	background: #ffffff;
	color: #0f172a;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
}

.settings-header {
	text-align: center;
}

.settings-title {
	margin: 0;
	font-size: 1.4rem;
}

.settings-list {
	display: flex;
	flex-direction: column;
	gap: 0.9rem;
}

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.75rem 0.9rem;
	border-radius: 0.75rem;
	background: #f8fafc;
}

.setting-text-group {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.setting-title {
	font-weight: 600;
	font-size: 1rem;
}

.setting-description {
	font-size: 0.84rem;
	color: #64748b;
}

.toggle-action {
	min-height: 2.75rem;
	padding: 0 1rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.65rem;
	background: #ffffff;
	font-size: 0.95rem;
	font-weight: 600;
	cursor: pointer;
}

.setting-checkbox {
	width: 1.45rem;
	height: 1.45rem;
}

.settings-footer {
	display: flex;
	justify-content: flex-end;
}

.primary-action {
	min-height: 3rem;
	padding: 0 1.4rem;
	border: none;
	border-radius: 0.75rem;
	background: #0284c7;
	color: #ffffff;
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
}
</style>
