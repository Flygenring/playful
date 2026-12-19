<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'

const emit = defineEmits<{
	closed: []
}>()

const {messages} = useLocale()
const {settings} = useParentalSession()

function toggleMuteState(): void {
	settings.isMuted = !settings.isMuted
}
</script>

<template>
	<ModalBase
		class="settings-overlay"
		:aria-label="messages.user.settings.title"
		@closed="emit('closed')"
	>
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
	</ModalBase>
</template>

<style scoped>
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
	overflow-y: auto;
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
