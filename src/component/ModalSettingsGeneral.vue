<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import Toggle from '@/component/control/Toggle.vue'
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
			<button
				type="button"
				class="dismiss-action"
				:aria-label="messages.parental.settings.close"
				@click="emit('closed')"
			>
				✕
			</button>
		</header>

		<div class="settings-list">
			<div class="setting-row">
				<span class="setting-title">{{ messages.parental.settings.soundEffects.title }}</span>
				<ActionTrigger variant="outline" :aria-pressed="!settings.isMuted" @activate="toggleMuteState">
					{{ settings.isMuted ? messages.parental.settings.soundEffects.muted : messages.parental.settings.soundEffects.on }}
				</ActionTrigger>
			</div>

			<Toggle
				v-model="settings.reducedMotion"
				:title="messages.parental.settings.reducedMotion.title"
				:description="messages.parental.settings.reducedMotion.description"
			/>
		</div>
	</ModalBase>
</template>

<style scoped>
.settings-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	padding-bottom: 0.55rem;
	border-bottom: 1px solid #e2e8f0;
}

.settings-title {
	margin: 0;
	font-size: 1.2rem;
	font-weight: 800;
}

.dismiss-action {
	flex-shrink: 0;
	width: 2rem;
	height: 2rem;
	border: none;
	border-radius: 999px;
	background: #f1f5f9;
	color: #475569;
	font-size: 0.95rem;
	font-weight: 800;
	cursor: pointer;
}

.settings-list {
	display: flex;
	flex-direction: column;
	overflow-y: auto;
}

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	padding: 0.55rem 0;
	border-bottom: 1px solid #e2e8f0;
}

.setting-title {
	font-weight: 700;
	font-size: 0.94rem;
}
</style>
