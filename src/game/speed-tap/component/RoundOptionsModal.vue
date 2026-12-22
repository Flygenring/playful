<script setup lang="ts">
import ModalGameOptions from '@/component/ModalGameOptions.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useSpeedTapSettings} from '@/game/speed-tap/composable/useSpeedTapSettings'
import {SPEED_TAP_PALETTE} from '@/game/speed-tap/constant/palette'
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
	<ModalGameOptions
		:title="copy.settings.roundOptionsTitle"
		:close-aria-text="copy.settings.closeOptionsAria"
		:reset-text="copy.settings.resetDefaults"
		:done-text="copy.play.done"
		:title-color="SPEED_TAP_PALETTE.accentBorder"
		@closed="emit('closed')"
		@reset="resetPreferences"
	>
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
	</ModalGameOptions>
</template>
