<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ParentalGate from '@/component/ParentalGate.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS} from '@/constant/time'

const {messages, formatText} = useLocale()
const {settings, overrideNightRestriction, refreshCooldownClock} = useParentalSession()

const isGateOpen = ref(false)
let pollIntervalHandle: ReturnType<typeof setInterval> | null = null

function handleParentUnlockTrigger(): void {
	if(!settings.requireChallengeForCooldownOverride) {
		overrideNightRestriction()
		return
	}
	isGateOpen.value = true
}

function handleGateUnlocked(): void {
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
		class="night-overlay"
		:dismissible="false"
		:z-index="1250"
		:aria-label="messages.parental.session.night.title"
	>
		<div class="night-illustration" aria-hidden="true">
			<svg viewBox="0 0 112 112" class="moon-svg">
				<circle cx="56" cy="56" r="46" fill="#1e1b4b" stroke="#818cf8" stroke-width="5"/>
				<path
					d="M 66 28 A 26 26 0 1 0 84 68 A 21 21 0 1 1 66 28 Z"
					fill="#fde047"
					stroke="#ca8a04"
					stroke-width="3"
					stroke-linejoin="round"
				/>
				<circle cx="76" cy="36" r="3" fill="#fef08a"/>
				<circle cx="84" cy="48" r="2.5" fill="#fef08a"/>
			</svg>
		</div>

		<h2 class="night-title">{{ messages.parental.session.night.title }}</h2>
		<p class="night-message">{{ messages.parental.session.night.message }}</p>

		<div class="night-schedule-badge" role="status">
			{{ formatText(messages.parental.session.night.opensAt, {time: settings.nightEndTime}) }}
		</div>

		<ActionTrigger variant="outline" @activate="handleParentUnlockTrigger">
			{{ messages.parental.session.night.parentOverride }}
		</ActionTrigger>

		<ParentalGate
			v-if="isGateOpen"
			@unlocked="handleGateUnlocked"
			@cancelled="isGateOpen = false"
		/>
	</ModalBase>
</template>

<style scoped>
.night-overlay :deep(.modal-card) {
	text-align: center;
	align-items: center;
	background: #eef2ff;
	border: 3px solid #6366f1;
}

.night-illustration {
	width: 5.5rem;
	height: 5.5rem;
}

.moon-svg {
	display: block;
	width: 100%;
	height: 100%;
}

.night-title {
	margin: 0;
	font-size: 1.55rem;
	font-weight: 800;
	color: #1e1b4b;
}

.night-message {
	margin: 0;
	font-size: 1.02rem;
	line-height: 1.45;
	color: #3730a3;
}

.night-schedule-badge {
	padding: 0.55rem 1.25rem;
	border-radius: 999px;
	background: #e0e7ff;
	border: 2px solid #818cf8;
	font-size: 0.96rem;
	font-weight: 800;
	color: #1e1b4b;
}
</style>
