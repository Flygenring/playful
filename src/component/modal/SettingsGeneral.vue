<script setup lang="ts">
import ModalBase from '@/component/modal/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'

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
		:title="messages.user.settings.title"
		:close-aria-text="messages.parental.settings.close"
		@closed="emit('closed')"
	>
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
	border-bottom: 1px solid var(--color-border-subtle);
}

.setting-title {
	font-weight: 700;
	font-size: 0.94rem;
}
</style>
