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

		<footer class="settings-footer">
			<ActionTrigger @activate="emit('closed')">
				{{ messages.parental.settings.close }}
			</ActionTrigger>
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
	gap: 0.85rem;
	overflow-y: auto;
}

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.7rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
}

.setting-title {
	font-weight: 700;
	font-size: 0.96rem;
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
