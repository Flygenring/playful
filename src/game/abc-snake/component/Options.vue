<script setup lang="ts">
import GameOptions from '@/component/modal/GameOptions.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useAbcSnakeSettings} from '../composable/useAbcSnakeSettings'
import {ABC_SNAKE_PALETTE} from '../constant/palette'
import {ABC_SNAKE_MODES} from '../constant/snake'
import {useAbcSnakeLocale} from '../locale'
import type {AbcSnakeMode} from '../types'

const emit = defineEmits<{
	closed: []
}>()

const {copy} = useAbcSnakeLocale()
const {preferences, resetPreferences} = useAbcSnakeSettings()

function formatModeOption(mode: AbcSnakeMode): string {
	return copy.value.settings.gameMode.options[mode]
}
</script>

<template>
	<GameOptions
		:title="copy.settings.optionsTitle"
		:close-aria-text="copy.settings.closeOptionsAria"
		:reset-text="copy.settings.resetDefaults"
		:done-text="copy.play.done"
		:title-color="ABC_SNAKE_PALETTE.accentBorder"
		@closed="emit('closed')"
		@reset="resetPreferences"
	>
		<PillSwitch
			v-model="preferences.gameMode"
			:title="copy.settings.gameMode.title"
			:description="copy.settings.gameMode.description"
			:options="ABC_SNAKE_MODES"
			:format-option="formatModeOption"
		/>
		<Toggle
			v-model="preferences.spawnBehindSnake"
			:title="copy.settings.spawnBehindSnake.title"
			:description="copy.settings.spawnBehindSnake.description"
		/>
		<Toggle
			v-model="preferences.highlightNextTarget"
			:title="copy.settings.highlightNext.title"
			:description="copy.settings.highlightNext.description"
		/>

		<Toggle
			v-model="preferences.gentleSpeed"
			:title="copy.settings.gentleSpeed.title"
			:description="copy.settings.gentleSpeed.description"
		/>

		<Toggle
			v-model="preferences.showConfetti"
			:title="copy.settings.confetti.title"
			:description="copy.settings.confetti.description"
		/>
	</GameOptions>
</template>
