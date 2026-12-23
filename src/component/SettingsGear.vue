<script setup lang="ts">
import {onUnmounted, ref} from 'vue'
import ModalSettingsGeneral from '@/component/ModalSettingsGeneral.vue'
import ModalSettingsParental from '@/component/ModalSettingsParental.vue'
import ParentalGate from '@/component/ParentalGate.vue'
import SettingsCog from '@/component/svg/SettingsCog.vue'
import {useLocale} from '@/composable/useLocale'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {PARENTAL_HOLD_DURATION_MILLISECONDS} from '@/constant/interface'

const {messages} = useLocale()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const isGeneralSettingsOpen = ref(false)
const isParentalGateOpen = ref(false)
const isParentalSettingsOpen = ref(false)
const holdPointerId = ref<number | null>(null)
let holdTimeoutIdentifier: number | null = null

function resetHoldTimer(): void {
	if(holdTimeoutIdentifier !== null) {
		window.clearTimeout(holdTimeoutIdentifier)
		holdTimeoutIdentifier = null
	}
	holdPointerId.value = null
}

function beginGearInteraction(event: PointerEvent): void {
	if(!event.isPrimary || holdPointerId.value !== null) {
		return
	}
	void unlockAudioEngine()
	holdPointerId.value = event.pointerId

	if(event.currentTarget instanceof Element && 'setPointerCapture' in event.currentTarget) {
		event.currentTarget.setPointerCapture(event.pointerId)
	}

	holdTimeoutIdentifier = window.setTimeout(() => {
		resetHoldTimer()
		playSynthesizedTone('chime')
		isParentalGateOpen.value = true
	}, PARENTAL_HOLD_DURATION_MILLISECONDS)
}

function completeGearInteraction(event: PointerEvent): void {
	if(event.pointerId !== holdPointerId.value) {
		return
	}
	resetHoldTimer()
	playSynthesizedTone('pop')
	isGeneralSettingsOpen.value = true
}

function cancelGearInteraction(event: PointerEvent): void {
	if(event.pointerId === holdPointerId.value) {
		resetHoldTimer()
	}
}

function activateGearFromKeyboard(): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	isGeneralSettingsOpen.value = true
}

function unlockParentalSettings(): void {
	isParentalGateOpen.value = false
	isParentalSettingsOpen.value = true
}

onUnmounted(() => {
	resetHoldTimer()
})
</script>

<template>
	<div class="settings-gear-wrapper">
		<button
			type="button"
			class="gear-trigger-action"
			:aria-label="messages.views.lobby.aria.settingsButton"
			@pointerdown="beginGearInteraction"
			@pointerup="completeGearInteraction"
			@pointercancel="cancelGearInteraction"
			@keydown.enter.prevent="activateGearFromKeyboard"
			@keydown.space.prevent="activateGearFromKeyboard"
		>
			<SettingsCog/>
		</button>

		<Teleport to="body">
			<ModalSettingsGeneral
				v-if="isGeneralSettingsOpen"
				@closed="isGeneralSettingsOpen = false"
			/>

			<ParentalGate
				v-if="isParentalGateOpen"
				@unlocked="unlockParentalSettings"
				@cancelled="isParentalGateOpen = false"
			/>

			<ModalSettingsParental
				v-if="isParentalSettingsOpen"
				@closed="isParentalSettingsOpen = false"
			/>
		</Teleport>
	</div>
</template>

<style scoped>
.settings-gear-wrapper {
	display: inline-flex;
	align-items: center;
	justify-content: center;
}

.gear-trigger-action {
	pointer-events: auto;
	width: clamp(3.55rem, 7.5vw, 4.25rem);
	height: clamp(3.5rem, 7.25vw, 4rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: none;
	transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.gear-trigger-action:hover {
	transform: rotate(22deg) scale(1.07);
}

.gear-trigger-action:active {
	transform: rotate(45deg) scale(0.91) translateY(3px);
}
</style>
