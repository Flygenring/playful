<script setup lang="ts">
import GameOptions from '@/component/modal/GameOptions.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useStarRacerSettings} from '../composable/useStarRacerSettings'
import {STAR_RACER_PALETTE} from '../constant/palette'
import {useStarRacerLocale} from '../locale'

const emit = defineEmits<{
	closed: []
}>()

const {copy} = useStarRacerLocale()
const {preferences, resetPreferences} = useStarRacerSettings()
</script>

<template>
	<GameOptions
		:title="copy.settings.optionsTitle"
		:close-aria-text="copy.settings.closeOptionsAria"
		:reset-text="copy.settings.resetDefaults"
		:done-text="copy.play.done"
		:title-color="STAR_RACER_PALETTE.hillBorder"
		@closed="emit('closed')"
		@reset="resetPreferences"
	>
		<Toggle
			v-model="preferences.showHopControl"
			:title="copy.settings.hopControl.title"
			:description="copy.settings.hopControl.description"
		/>

		<Toggle
			v-model="preferences.showObstacles"
			:title="copy.settings.obstacles.title"
			:description="copy.settings.obstacles.description"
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
