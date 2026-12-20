<script setup lang="ts">
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import Select from '@/component/control/Select.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {
	COOLDOWN_DURATION_OPTIONS_MINUTES,
	SESSION_LIMIT_OPTIONS_MINUTES,
	SUPPORTED_LOCALES,
} from '@/constant/defaultSettings'
import type {SupportedLocale} from '@/type/locale'

const emit = defineEmits<{
	closed: []
}>()

const {messages, formatText} = useLocale()
const {
	settings,
	remainingPlaySeconds,
	hasTimeLimit,
	updateSessionLimitMinutes,
	resetPlaytimeSession,
	formatDurationSeconds,
} = useParentalSession()

function toggleMuteState(): void {
	settings.isMuted = !settings.isMuted
}

function formatLocaleOption(localeCode: SupportedLocale): string {
	return messages.value.parental.settings.language.options[localeCode]
}

function formatSessionLimitOption(minutes: number): string {
	return minutes === 0
		? messages.value.parental.settings.sessionLimit.unlimitedOption
		: formatText(messages.value.parental.settings.sessionLimit.minutesSuffix, {minutes})
}

function formatCooldownOption(minutes: number): string {
	return formatText(messages.value.parental.settings.sessionLimit.minutesSuffix, {minutes})
}
</script>

<template>
	<ModalBase
		class="settings-overlay"
		:aria-label="messages.parental.settings.title"
		@closed="emit('closed')"
	>
		<header class="settings-header">
			<h2 class="settings-title">{{ messages.parental.settings.title }}</h2>
			<p v-if="hasTimeLimit" class="session-status-badge">
				{{
					formatText(messages.parental.session.play.remaining, {
						formatted: formatDurationSeconds(remainingPlaySeconds),
					})
				}}
			</p>
		</header>

		<div class="settings-list">
			<Select
				v-model="settings.locale"
				:title="messages.parental.settings.language.title"
				:options="SUPPORTED_LOCALES"
				:format-option="formatLocaleOption"
			/>

			<div class="setting-row">
				<span class="setting-title">{{ messages.parental.settings.soundEffects.title }}</span>
				<ActionTrigger variant="outline" :aria-pressed="!settings.isMuted" @activate="toggleMuteState">
					{{ settings.isMuted ? messages.parental.settings.soundEffects.muted : messages.parental.settings.soundEffects.on }}
				</ActionTrigger>
			</div>

			<Toggle
				v-model="settings.reducedMotion"
				:title="messages.parental.settings.reducedMotion.title"
				:description="messages.parental.settings.reducedMotion.description"
			/>

			<Select
				:model-value="settings.sessionLimitMinutes"
				:title="messages.parental.settings.sessionLimit.title"
				:options="SESSION_LIMIT_OPTIONS_MINUTES"
				:format-option="formatSessionLimitOption"
				@update:model-value="updateSessionLimitMinutes"
			/>

			<Select
				v-model="settings.cooldownDurationMinutes"
				:title="messages.parental.settings.cooldown.duration"
				:options="COOLDOWN_DURATION_OPTIONS_MINUTES"
				:format-option="formatCooldownOption"
			/>

			<Toggle
				v-model="settings.requireChallengeForCooldownOverride"
				:title="messages.parental.settings.requireOverride"
			/>
		</div>

		<footer class="settings-footer">
			<ActionTrigger v-if="hasTimeLimit" variant="secondary" @activate="resetPlaytimeSession">
				{{ messages.parental.settings.resetSession }}
			</ActionTrigger>
			<ActionTrigger @activate="emit('closed')">
				{{ messages.parental.settings.close }}
			</ActionTrigger>
		</footer>
	</ModalBase>
</template>

<style scoped>
.settings-overlay {
	font-family: var(--font-family-utility), system-ui;
	font-size: var(--font-size-utility);
	letter-spacing: normal;
}

.settings-header {
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	text-align: center;
}

.settings-title {
	margin: 0;
	font-size: 1.4rem;
}

.session-status-badge {
	margin: 0 auto;
	padding: 0.3rem 0.75rem;
	border-radius: 999px;
	background: #e0f2fe;
	color: #0369a1;
	font-size: 0.9rem;
	font-weight: 600;
}

.settings-list {
	display: flex;
	flex-direction: column;
	gap: 0.85rem;
	overflow-y: auto;
}

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.7rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
}

.setting-title {
	font-weight: 700;
	font-size: 0.96rem;
}

.settings-footer {
	display: flex;
	gap: 0.75rem;
	justify-content: flex-end;
}
</style>
