<script setup lang="ts">
import ModalGameOptions from '@/component/ModalGameOptions.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import Toggle from '@/component/control/Toggle.vue'
import {usePopItSettings} from '../composable/usePopItSettings'
import {POP_IT_GAME_MODES} from '../constant/entity'
import {POP_IT_PALETTE} from '../constant/palette'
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
	<ModalGameOptions
		:title="copy.settings.optionsTitle"
		:close-aria-text="copy.settings.closeOptionsAria"
		:reset-text="copy.settings.resetDefaults"
		:done-text="copy.play.done"
		:title-color="POP_IT_PALETTE.accentBorder"
		@closed="emit('closed')"
		@reset="resetPreferences"
	>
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
	</ModalGameOptions>
</template>
