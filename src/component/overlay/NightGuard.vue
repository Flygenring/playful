<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'
import ModalBase from '@/component/modal/ModalBase.vue'
import ParentalGate from '@/component/modal/ParentalGate.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import CrescentMoon from '@/component/svg/CrescentMoon.vue'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {OVERLAY_PALETTE} from '@/constant/color/palette'
import {COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS} from '@/constant/time'
import {buildCssVariables} from '@/engine/styleVariables'

const nightStyleVariables = buildCssVariables('night', {
	surface: OVERLAY_PALETTE.nightSurface,
	border: OVERLAY_PALETTE.nightBorder,
	title: OVERLAY_PALETTE.nightTitle,
	message: OVERLAY_PALETTE.nightMessage,
	badgeFill: OVERLAY_PALETTE.nightBadgeFill,
	badgeBorder: OVERLAY_PALETTE.nightBadgeBorder,
})

const {messages, formatText} = useLocale()
const {settings, overrideNightRestriction, refreshCooldownClock} = useParentalSession()

const isGateOpen = ref(false)
let pollIntervalHandle: ReturnType<typeof setInterval> | null = null

function requestNightUnlock(): void {
	if(!settings.requireChallengeForCooldownOverride) {
		overrideNightRestriction()
		return
	}
	isGateOpen.value = true
}

function completeNightUnlock(): void {
	isGateOpen.value = false
	overrideNightRestriction()
}

onMounted(() => {
	refreshCooldownClock()
	pollIntervalHandle = setInterval(() => {
		refreshCooldownClock()
	}, COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS)
})

onUnmounted(() => {
	if(pollIntervalHandle !== null) {
		clearInterval(pollIntervalHandle)
	}
})
</script>

<template>
	<ModalBase
		class="night-overlay utility-modal"
		:style="nightStyleVariables"
		:dismissible="false"
		:z-index="1250"
		:aria-label="messages.parental.session.night.title"
	>
		<div class="night-illustration">
			<CrescentMoon variant="night"/>
		</div>

		<h2 class="night-title">{{ messages.parental.session.night.title }}</h2>
		<p class="night-message">{{ messages.parental.session.night.message }}</p>

		<div class="night-schedule-badge" role="status">
			{{ formatText(messages.parental.session.night.opensAt, {time: settings.nightEndTime}) }}
		</div>

		<ActionTrigger variant="outline" @activate="requestNightUnlock">
			{{ messages.parental.session.night.parentOverride }}
		</ActionTrigger>

		<ParentalGate
			v-if="isGateOpen"
			@unlocked="completeNightUnlock"
			@cancelled="isGateOpen = false"
		/>
	</ModalBase>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.night-overlay :deep(.modal-card) {
	text-align: center;
	align-items: center;
	background: var(--night-surface);
	border: 3px solid var(--night-border);
}

.night-illustration {
	width: 5.5rem;
	height: 5.5rem;
}

.night-title {
	margin: 0;
	font-size: 1.55rem;
	font-weight: 800;
	color: var(--night-title);
}

.night-message {
	margin: 0;
	font-size: 1.02rem;
	line-height: 1.45;
	color: var(--night-message);
}

.night-schedule-badge {
	padding: 0.55rem 1.25rem;
	border-radius: 999px;
	background: var(--night-badge-fill);
	border: 2px solid var(--night-badge-border);
	font-size: 0.96rem;
	font-weight: 800;
	color: var(--night-title);
}
</style>
