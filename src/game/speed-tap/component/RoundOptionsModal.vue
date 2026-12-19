<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useSpeedTapSettings} from '@/game/speed-tap/composable/useSpeedTapSettings'
import {ROUND_DURATION_CHOICES_SECONDS} from '@/game/speed-tap/constant/round'
import {useSpeedTapLocale} from '../locale'

const emit = defineEmits<{
	closed: []
}>()

const {copy, formatText} = useSpeedTapLocale()
const {preferences, resetPreferences} = useSpeedTapSettings()

function formatDurationOption(seconds: number): string {
	return seconds > 0
		? formatText(copy.value.play.secondsSuffix, {seconds})
		: copy.value.play.unlimitedOption
}
</script>

<template>
	<ModalBase
		class="options-overlay"
		:z-index="950"
		:aria-label="copy.settings.roundOptionsTitle"
		@closed="emit('closed')"
	>
		<header class="options-header">
			<h2 class="options-title">{{ copy.settings.roundOptionsTitle }}</h2>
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
				v-model="preferences.durationSeconds"
				:title="copy.settings.duration.title"
				:description="copy.settings.duration.description"
				:options="ROUND_DURATION_CHOICES_SECONDS"
				:format-option="formatDurationOption"
			/>

			<Toggle
				v-model="preferences.showCountdown"
				:title="copy.settings.countdown.title"
				:description="copy.settings.countdown.description"
			/>

			<Toggle
				v-model="preferences.showProgress"
				:title="copy.settings.progress.title"
				:description="copy.settings.progress.description"
			/>

			<Toggle
				v-model="preferences.allowScreenWideTap"
				:title="copy.settings.tapTarget.title"
				:description="copy.settings.tapTarget.description"
			/>

			<Toggle
				v-model="preferences.showRanks"
				:title="copy.settings.scoringTiers.title"
				:description="copy.settings.scoringTiers.description"
			/>

			<Toggle
				v-model="preferences.showConfetti"
				:title="copy.settings.confetti.title"
				:description="copy.settings.confetti.description"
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
	color: #0369a1;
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
