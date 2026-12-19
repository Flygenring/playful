<script setup lang="ts">
import {onMounted, onUnmounted} from 'vue'
import {useLocale} from '@/composables/useLocale'
import {useSpeedTapSettings} from '../composables/useSpeedTapSettings'
import {ROUND_DURATION_CHOICES_SECONDS} from '../constants/round'

const emit = defineEmits<{
	closed: []
}>()

const {messages, formatText} = useLocale()
const {preferences, resetPreferences} = useSpeedTapSettings()

function selectDuration(seconds: number): void {
	preferences.durationSeconds = seconds
}

function dismissOnEscape(event: KeyboardEvent): void {
	if(event.key === 'Escape') {
		emit('closed')
	}
}

onMounted(() => {
	window.addEventListener('keydown', dismissOnEscape)
})

onUnmounted(() => {
	window.removeEventListener('keydown', dismissOnEscape)
})
</script>

<template>
	<div
		class="options-overlay"
		role="dialog"
		aria-modal="true"
		:aria-label="messages.games.speedTapContent.roundOptionsTitle"
		@click.self="emit('closed')"
	>
		<div class="options-card">
			<header class="options-header">
				<h2 class="options-title">{{ messages.games.speedTapContent.roundOptionsTitle }}</h2>
				<button
					type="button"
					class="dismiss-action"
					:aria-label="messages.games.speedTapContent.closeOptionsAria"
					@click="emit('closed')"
				>
					✕
				</button>
			</header>

			<div class="options-list">
				<div class="option-block">
					<div class="option-copy">
						<span class="option-heading">{{ messages.games.speedTapContent.durationTitle }}</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.durationDescription }}
						</span>
					</div>
					<div class="duration-pills" role="radiogroup">
						<button
							v-for="choice in ROUND_DURATION_CHOICES_SECONDS"
							:key="choice"
							type="button"
							role="radio"
							class="duration-pill"
							:aria-checked="preferences.durationSeconds === choice"
							:class="{'is-selected': preferences.durationSeconds === choice}"
							@click="selectDuration(choice)"
						>
							{{
								choice > 0
									? formatText(messages.games.speedTapContent.secondsSuffix, {seconds: choice})
									: messages.games.speedTapContent.unlimitedOption
							}}
						</button>
					</div>
				</div>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">{{ messages.games.speedTapContent.countdownTitle }}</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.countdownDescription }}
						</span>
					</span>
					<input v-model="preferences.showCountdown" type="checkbox" class="option-checkbox"/>
				</label>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">
							{{ messages.games.speedTapContent.progressRingTitle }}
						</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.progressRingDescription }}
						</span>
					</span>
					<input v-model="preferences.showProgressRing" type="checkbox" class="option-checkbox"/>
				</label>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">{{ messages.games.speedTapContent.screenWideTitle }}</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.screenWideDescription }}
						</span>
					</span>
					<input v-model="preferences.allowScreenWideTap" type="checkbox" class="option-checkbox"/>
				</label>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">
							{{ messages.games.speedTapContent.rhythmGraphTitle }}
						</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.rhythmGraphDescription }}
						</span>
					</span>
					<input v-model="preferences.showRhythmGraph" type="checkbox" class="option-checkbox"/>
				</label>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">
							{{ messages.games.speedTapContent.scoringTiersTitle }}
						</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.scoringTiersDescription }}
						</span>
					</span>
					<input v-model="preferences.showMilestoneRanks" type="checkbox" class="option-checkbox"/>
				</label>

				<label class="option-row">
					<span class="option-copy">
						<span class="option-heading">{{ messages.games.speedTapContent.confettiTitle }}</span>
						<span class="option-detail">
							{{ messages.games.speedTapContent.confettiDescription }}
						</span>
					</span>
					<input v-model="preferences.showConfetti" type="checkbox" class="option-checkbox"/>
				</label>
			</div>

			<footer class="options-footer">
				<button type="button" class="reset-action" @click="resetPreferences">
					{{ messages.games.speedTapContent.resetDefaults }}
				</button>
				<button type="button" class="confirm-action" @click="emit('closed')">
					{{ messages.games.speedTapContent.done }}
				</button>
			</footer>
		</div>
	</div>
</template>

<style scoped>
.options-overlay {
	position: fixed;
	inset: 0;
	z-index: 950;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1.25rem;
	background: rgba(15, 23, 42, 0.76);
}

.options-card {
	width: 100%;
	max-width: 28rem;
	max-height: 84dvh;
	border-radius: 1.5rem;
	background: #ffffff;
	color: #0f172a;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-shadow: 0 22px 44px rgba(15, 23, 42, 0.32);
}

.options-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1rem 1.25rem;
	border-bottom: 1px solid #e2e8f0;
}

.options-title {
	margin: 0;
	font-size: 1.2rem;
	font-weight: 800;
	color: #0369a1;
}

.dismiss-action {
	width: 2.25rem;
	height: 2.25rem;
	border: none;
	border-radius: 999px;
	background: #f1f5f9;
	color: #475569;
	font-weight: 800;
	cursor: pointer;
}

.options-list {
	padding: 0.9rem 1.25rem;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
}

.option-block,
.option-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.85rem;
	padding: 0.65rem 0.85rem;
	border-radius: 0.85rem;
	background: #f8fafc;
}

.option-block {
	flex-direction: column;
	align-items: stretch;
}

.option-copy {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.option-heading {
	font-size: 0.95rem;
	font-weight: 700;
}

.option-detail {
	font-size: 0.8rem;
	color: #64748b;
}

.duration-pills {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 0.35rem;
	padding: 0.25rem;
	border-radius: 999px;
	background: #e2e8f0;
}

.duration-pill {
	padding: 0.45rem 0.5rem;
	border: none;
	border-radius: 999px;
	background: transparent;
	color: #475569;
	font-size: 0.82rem;
	font-weight: 800;
	cursor: pointer;
}

.duration-pill.is-selected {
	background: #0284c7;
	color: #ffffff;
}

.option-checkbox {
	flex-shrink: 0;
	width: 1.4rem;
	height: 1.4rem;
}

.options-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.9rem 1.25rem;
	border-top: 1px solid #e2e8f0;
	background: #f8fafc;
}

.reset-action {
	border: none;
	background: transparent;
	color: #64748b;
	font-size: 0.9rem;
	font-weight: 700;
	cursor: pointer;
}

.confirm-action {
	padding: 0.65rem 1.5rem;
	border: none;
	border-radius: 999px;
	background: #0284c7;
	color: #ffffff;
	font-size: 0.95rem;
	font-weight: 800;
	cursor: pointer;
}
</style>
