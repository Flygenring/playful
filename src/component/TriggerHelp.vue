<script setup lang="ts">
import {ref} from 'vue'
import Modal from '@/component/help/Modal.vue'
import HelpQuestionMark from '@/component/svg/HelpQuestionMark.vue'
import {useLocale} from '@/composable/state/useLocale'
import {useServiceWorkerUpdate} from '@/composable/session/useServiceWorkerUpdate'
import {useSoundEffects} from '@/composable/media/useSoundEffects'

const {messages} = useLocale()
const {isUpdateAvailable} = useServiceWorkerUpdate()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const isHelpOpen = ref(false)

function openHelpModal(): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	isHelpOpen.value = true
}

function closeHelpModal(): void {
	isHelpOpen.value = false
}
</script>

<template>
	<div class="help-trigger-wrapper">
		<button
			type="button"
			class="help-trigger-action"
			:aria-label="messages.views.lobby.aria.helpTrigger"
			@click="openHelpModal"
		>
			<HelpQuestionMark/>
			<span v-if="isUpdateAvailable" class="update-indicator-dot" aria-hidden="true"/>
		</button>

		<Teleport to="body">
			<Modal v-if="isHelpOpen" @closed="closeHelpModal"/>
		</Teleport>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.help-trigger-wrapper {
	display: inline-flex;
	align-items: center;
	justify-content: center;
}

.help-trigger-action {
	position: relative;
	pointer-events: auto;
	width: clamp(3.25rem, 6.75vw, 4rem);
	height: clamp(3.25rem, 6.75vw, 4rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.help-trigger-action:hover {
	transform: rotate(-10deg) scale(1.07);
}

.help-trigger-action:active {
	transform: rotate(-16deg) scale(0.91) translateY(3px);
}

.update-indicator-dot {
	position: absolute;
	top: 0.25rem;
	right: 0.25rem;
	width: 0.9rem;
	height: 0.9rem;
	border: 2.5px solid var(--color-surface-primary);
	border-radius: 999px;
	background: var(--color-accent-warning);
	box-shadow: 0 2px 5px rgba(15, 23, 42, 0.28);
	pointer-events: none;
}
</style>
