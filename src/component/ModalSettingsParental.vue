<script setup lang="ts">
import {computed, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import Select from '@/component/control/Select.vue'
import Toggle from '@/component/control/Toggle.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {
	BACKDROP_THEME_OPTIONS,
	COOLDOWN_DURATION_OPTIONS_MINUTES,
	SESSION_LIMIT_OPTIONS_MINUTES,
	SUPPORTED_LOCALES,
} from '@/constant/defaultSettings'
import {toTitleCase} from '@/engine/textFormat'
import {resetAllGameScores} from '@/game/registry'
import type {BackdropThemePreference} from '@/type/graphics'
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

const haveScoresBeenReset = ref(false)

const trimmedPlayerName = computed(() => settings.playerName.trim())
const titleCasedPlayerName = computed(() => toTitleCase(settings.playerName))

const shouldOfferTitleCase = computed(
	() => trimmedPlayerName.value.length > 0 && trimmedPlayerName.value !== titleCasedPlayerName.value,
)

function applyTitleCaseSuggestion(): void {
	settings.playerName = titleCasedPlayerName.value
}

function trimStoredPlayerName(): void {
	settings.playerName = trimmedPlayerName.value
}

function clearAllSavedScores(): void {
	resetAllGameScores()
	haveScoresBeenReset.value = true
}

function closeSettingsModal(): void {
	trimStoredPlayerName()
	emit('closed')
}

function toggleMuteState(): void {
	settings.isMuted = !settings.isMuted
}

function formatLocaleOption(localeCode: SupportedLocale): string {
	return messages.value.parental.settings.language.options[localeCode]
}

function formatBackdropThemeOption(theme: BackdropThemePreference): string {
	return messages.value.parental.settings.backdropTheme.options[theme]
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
		@closed="closeSettingsModal"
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
			<div class="name-setting-block">
				<label class="name-setting-row" for="parental-player-name-input">
					<span class="setting-copy">
						<span class="setting-title">{{ messages.parental.settings.playerName.title }}</span>
						<span class="setting-description">{{ messages.parental.settings.playerName.description }}</span>
					</span>
					<input
						id="parental-player-name-input"
						v-model="settings.playerName"
						type="text"
						maxlength="32"
						autocomplete="off"
						autocorrect="off"
						spellcheck="false"
						class="name-input"
						:placeholder="messages.parental.settings.playerName.placeholder"
						@blur="trimStoredPlayerName"
					/>
				</label>

				<div v-if="shouldOfferTitleCase" class="title-case-suggestion">
					<button
						type="button"
						class="title-case-action"
						@click="applyTitleCaseSuggestion"
					>
						{{
							formatText(messages.parental.settings.playerName.titleCaseSuggestion, {
								suggested: titleCasedPlayerName,
							})
						}}
					</button>
				</div>
			</div>

			<Select
				v-model="settings.locale"
				:title="messages.parental.settings.language.title"
				:options="SUPPORTED_LOCALES"
				:format-option="formatLocaleOption"
			/>

			<Select
				v-model="settings.backdropTheme"
				:title="messages.parental.settings.backdropTheme.title"
				:options="BACKDROP_THEME_OPTIONS"
				:format-option="formatBackdropThemeOption"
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
				v-model="settings.nightRestrictionEnabled"
				:title="messages.parental.settings.nightRestriction.title"
				:description="messages.parental.settings.nightRestriction.description"
			/>

			<div v-if="settings.nightRestrictionEnabled" class="night-time-range-row">
				<label class="time-field">
					<span class="time-field-label">
						{{ messages.parental.settings.nightRestriction.startLabel }}
					</span>
					<input
						v-model="settings.nightStartTime"
						type="time"
						class="time-input"
					/>
				</label>

				<label class="time-field">
					<span class="time-field-label">
						{{ messages.parental.settings.nightRestriction.endLabel }}
					</span>
					<input
						v-model="settings.nightEndTime"
						type="time"
						class="time-input"
					/>
				</label>
			</div>

			<Toggle
				v-model="settings.requireChallengeForCooldownOverride"
				:title="messages.parental.settings.requireOverride"
			/>
		</div>

		<footer class="settings-footer">
			<ActionTrigger
				variant="secondary"
				:disabled="haveScoresBeenReset"
				@activate="clearAllSavedScores"
			>
				{{
					haveScoresBeenReset
						? messages.parental.settings.scoresResetConfirmation
						: messages.parental.settings.resetScores
				}}
			</ActionTrigger>
			<ActionTrigger v-if="hasTimeLimit" variant="secondary" @activate="resetPlaytimeSession">
				{{ messages.parental.settings.resetSession }}
			</ActionTrigger>
			<ActionTrigger @activate="closeSettingsModal">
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

.name-setting-block {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	padding: 0.7rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
}

.name-setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.9rem;
}

.setting-copy {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.setting-description {
	font-size: 0.82rem;
	line-height: 1.3;
	color: #64748b;
}

.name-input {
	width: 11rem;
	max-width: 48%;
	min-height: 2.5rem;
	padding: 0 0.75rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.65rem;
	background: #ffffff;
	color: #0f172a;
	font-size: 0.94rem;
	font-weight: 700;
	user-select: text;
	-webkit-user-select: text;
}

.title-case-suggestion {
	display: flex;
	justify-content: flex-end;
}

.title-case-action {
	padding: 0.35rem 0.75rem;
	border: 1.5px solid #38bdf8;
	border-radius: 999px;
	background: #e0f2fe;
	color: #0369a1;
	font-size: 0.82rem;
	font-weight: 700;
	cursor: pointer;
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

.night-time-range-row {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.75rem;
	padding: 0.75rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
	border: 1px solid #e2e8f0;
}

.time-field {
	display: flex;
	flex-direction: column;
	gap: 0.3rem;
}

.time-field-label {
	font-size: 0.84rem;
	font-weight: 700;
	color: #334155;
}

.time-input {
	padding: 0.45rem 0.65rem;
	border: 2px solid #cbd5e1;
	border-radius: 0.6rem;
	background: #ffffff;
	color: #0f172a;
	font-family: inherit;
	font-size: 0.95rem;
	font-weight: 700;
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
