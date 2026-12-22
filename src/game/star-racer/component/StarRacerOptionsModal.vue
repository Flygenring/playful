<script setup lang="ts">
import ModalGameOptions from '@/component/ModalGameOptions.vue'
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
	<ModalGameOptions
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
			v-model="preferences.gentleSpeed"
			:title="copy.settings.gentleSpeed.title"
			:description="copy.settings.gentleSpeed.description"
		/>

		<Toggle
			v-model="preferences.showConfetti"
			:title="copy.settings.confetti.title"
			:description="copy.settings.confetti.description"
		/>
	</ModalGameOptions>
</template>
