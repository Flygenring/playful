<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
import { useParentalSession } from '@/composables/useParentalSession'
import {
	COOLDOWN_DURATION_OPTIONS_MINUTES,
	SESSION_LIMIT_OPTIONS_MINUTES,
} from '@/constants/defaultSettings'

const emit = defineEmits<{
	closed: []
}>()

const { messages, formatText } = useLocale()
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

function selectSessionLimit(event: Event): void {
	const target = event.target as HTMLSelectElement
	updateSessionLimitMinutes(Number.parseInt(target.value, 10))
}

function selectCooldownDuration(event: Event): void {
	const target = event.target as HTMLSelectElement
	settings.cooldownDurationMinutes = Number.parseInt(target.value, 10)
}
</script>

<template>
	<div class="settings-overlay" role="dialog" aria-modal="true" :aria-label="messages.parental.settings.title">
		<div class="settings-card">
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
				<div class="setting-row">
					<span class="setting-label">{{ messages.parental.settings.soundEffects.label }}</span>
					<button type="button" class="toggle-button" :aria-pressed="!settings.isMuted" @click="toggleMuteState">
						{{ settings.isMuted ? messages.parental.settings.soundEffects.muted : messages.parental.settings.soundEffects.on }}
					</button>
				</div>

				<label class="setting-row">
					<span class="setting-text-group">
						<span class="setting-label">{{ messages.parental.settings.reducedMotion.label }}</span>
						<span class="setting-description">{{ messages.parental.settings.reducedMotion.description }}</span>
					</span>
					<input v-model="settings.reducedMotion" type="checkbox" class="setting-checkbox" />
				</label>

				<label class="setting-row">
					<span class="setting-label">{{ messages.parental.settings.sessionLimit.label }}</span>
					<select :value="settings.sessionLimitMinutes" class="setting-select" @change="selectSessionLimit">
						<option v-for="minutes in SESSION_LIMIT_OPTIONS_MINUTES" :key="minutes" :value="minutes">
							{{
								minutes === 0
									? messages.parental.settings.sessionLimit.unlimitedOption
									: formatText(messages.parental.settings.sessionLimit.minutesSuffix, {minutes})
							}}
						</option>
					</select>
				</label>

				<label class="setting-row">
					<span class="setting-label">{{ messages.parental.settings.cooldown.duration }}</span>
					<select :value="settings.cooldownDurationMinutes" class="setting-select" @change="selectCooldownDuration">
						<option v-for="minutes in COOLDOWN_DURATION_OPTIONS_MINUTES" :key="minutes" :value="minutes">
							{{ formatText(messages.parental.settings.sessionLimit.minutesSuffix, {minutes}) }}
						</option>
					</select>
				</label>

				<label class="setting-row">
					<span class="setting-label">{{ messages.parental.settings.requireOverride }}</span>
					<input v-model="settings.requireArithmeticForCooldownOverride" type="checkbox" class="setting-checkbox" />
				</label>
			</div>

			<footer class="settings-footer">
				<button v-if="hasTimeLimit" type="button" class="secondary-button" @click="resetPlaytimeSession">
					{{ messages.parental.settings.resetSession }}
				</button>
				<button type="button" class="primary-button" @click="emit('closed')">
					{{ messages.parental.settings.close }}
				</button>
			</footer>
		</div>
	</div>
</template>

<style scoped>
.settings-overlay {
	position: fixed;
	inset: 0;
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1.5rem;
	background: rgba(15, 23, 42, 0.78);
}

.settings-card {
	width: 100%;
	max-width: 30rem;
	padding: 1.75rem;
	border-radius: 1.25rem;
	background: #ffffff;
	color: #0f172a;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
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
	gap: 0.9rem;
}

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.65rem 0.85rem;
	border-radius: 0.75rem;
	background: #f8fafc;
}

.setting-text-group {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.setting-label {
	font-weight: 600;
	font-size: 0.98rem;
}

.setting-description {
	font-size: 0.82rem;
	color: #64748b;
}

.toggle-button,
.setting-select {
	min-height: 2.5rem;
	padding: 0 0.85rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.65rem;
	background: #ffffff;
	font-size: 0.95rem;
	font-weight: 600;
}

.setting-checkbox {
	width: 1.35rem;
	height: 1.35rem;
}

.settings-footer {
	display: flex;
	gap: 0.75rem;
	justify-content: flex-end;
}

.primary-button,
.secondary-button {
	min-height: 3rem;
	padding: 0 1.25rem;
	border: none;
	border-radius: 0.75rem;
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
}

.primary-button {
	background: #0284c7;
	color: #ffffff;
}

.secondary-button {
	background: #f1f5f9;
	color: #334155;
}
</style>
