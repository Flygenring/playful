<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import Toggle from '@/component/control/Toggle.vue'
import {usePopItSettings} from '../composable/usePopItSettings'
import {POP_IT_GAME_MODES} from '../constant/balloon'
import {usePopItLocale} from '../locale'
import type {PopItGameMode} from '../types'

const emit = defineEmits<{
	closed: []
}>()

const {copy} = usePopItLocale()
const {preferences, resetPreferences} = usePopItSettings()

function formatModeOption(mode: PopItGameMode): string {
	return copy.value.settings.gameMode.options[mode]
}
</script>

<template>
	<ModalBase
		class="options-overlay"
		:z-index="950"
		:aria-label="copy.settings.optionsTitle"
		@closed="emit('closed')"
	>
		<header class="options-header">
			<h2 class="options-title">{{ copy.settings.optionsTitle }}</h2>
			<button
				type="button"
				class="dismiss-action"
				:aria-label="copy.settings.closeOptionsAria"
				@click="emit('closed')"
			>
				✕
			</button>
		</header>

		<div class="options-list">
			<PillSwitch
				v-model="preferences.gameMode"
				:title="copy.settings.gameMode.title"
				:description="copy.settings.gameMode.description"
				:options="POP_IT_GAME_MODES"
				:format-option="formatModeOption"
			/>

			<Toggle
				v-model="preferences.showConfetti"
				:title="copy.settings.confetti.title"
				:description="copy.settings.confetti.description"
			/>

			<Toggle
				v-model="preferences.gentleSpeed"
				:title="copy.settings.gentleSpeed.title"
				:description="copy.settings.gentleSpeed.description"
			/>
		</div>

		<footer class="options-footer">
			<ActionTrigger variant="ghost" @activate="resetPreferences">
				{{ copy.settings.resetDefaults }}
			</ActionTrigger>
			<ActionTrigger @activate="emit('closed')">
				{{ copy.play.done }}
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
	color: #15803d;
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
