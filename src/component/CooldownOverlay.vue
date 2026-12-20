<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ParentalGate from '@/component/ParentalGate.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS} from '@/constant/time'

const emit = defineEmits<{
	unlocked: []
}>()

const {messages, formatText} = useLocale()
const {
	settings,
	cooldownRemainingSeconds,
	refreshCooldownClock,
	resetPlaytimeSession,
	formatDurationSeconds,
} = useParentalSession()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const isGateVisible = ref(false)
let clockPollTimerIdentifier: number | null = null

function requestEarlyUnlock(): void {
	void unlockAudioEngine()
	if(settings.requireChallengeForCooldownOverride) {
		playSynthesizedTone('pop')
		isGateVisible.value = true
		return
	}
	completeEarlyUnlock()
}

function completeEarlyUnlock(): void {
	isGateVisible.value = false
	playSynthesizedTone('chime')
	resetPlaytimeSession()
	emit('unlocked')
}

function dismissGate(): void {
	isGateVisible.value = false
}

onMounted(() => {
	refreshCooldownClock()
	clockPollTimerIdentifier = window.setInterval(() => {
		refreshCooldownClock()
	}, COOLDOWN_CLOCK_POLL_INTERVAL_MILLISECONDS)
})

onUnmounted(() => {
	if(clockPollTimerIdentifier !== null) {
		window.clearInterval(clockPollTimerIdentifier)
		clockPollTimerIdentifier = null
	}
})
</script>

<template>
	<ModalBase
		class="cooldown-overlay"
		:dismissible="false"
		:z-index="900"
		:aria-label="messages.parental.session.cooldown.title"
	>
		<div class="cooldown-body">
			<svg class="moon-illustration" viewBox="0 0 120 120" aria-hidden="true">
				<circle cx="60" cy="60" r="52" fill="#e0f2fe"/>
				<path
					d="M 72 30 A 30 30 0 1 0 92 78 A 24 24 0 1 1 72 30 Z"
					fill="#38bdf8"
					stroke="#0369a1"
					stroke-width="4"
					stroke-linejoin="round"
				/>
				<circle cx="84" cy="40" r="3.5" fill="#fbbf24"/>
				<circle cx="94" cy="56" r="2.5" fill="#fbbf24"/>
			</svg>

			<h2 class="cooldown-title">{{ messages.parental.session.cooldown.title }}</h2>
			<p class="cooldown-message">{{ messages.parental.session.cooldown.message }}</p>

			<p class="cooldown-timer" role="status">
				{{
					formatText(messages.parental.session.cooldown.remaining, {
						formatted: formatDurationSeconds(cooldownRemainingSeconds),
					})
				}}
			</p>

			<button type="button" class="override-trigger" @click="requestEarlyUnlock">
				{{ messages.parental.session.parentOverride }}
			</button>
		</div>

		<ParentalGate
			v-if="isGateVisible"
			@unlocked="completeEarlyUnlock"
			@cancelled="dismissGate"
		/>
	</ModalBase>
</template>

<style scoped>
.cooldown-overlay {
	font-family: var(--font-family-utility), system-ui;
	font-size: var(--font-size-utility);
	letter-spacing: normal;
	background: rgba(15, 23, 42, 0.84);
}

.cooldown-body {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1rem;
	text-align: center;
}

.moon-illustration {
	width: 5.5rem;
	height: 5.5rem;
}

.cooldown-title {
	margin: 0;
	font-size: 1.5rem;
}

.cooldown-message {
	margin: 0;
	font-size: 1.05rem;
	line-height: 1.45;
	color: #475569;
}

.cooldown-timer {
	margin: 0.25rem 0;
	padding: 0.5rem 1.1rem;
	border-radius: 999px;
	background: #e0f2fe;
	color: #0369a1;
	font-size: 1.05rem;
	font-weight: 700;
}

.override-trigger {
	margin-top: 0.5rem;
	min-height: 3rem;
	padding: 0 1.25rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.75rem;
	background: #f8fafc;
	color: #334155;
	font-size: 0.95rem;
	font-weight: 600;
	cursor: pointer;
}
</style>
