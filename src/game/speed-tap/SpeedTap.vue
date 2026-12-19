<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import GameHud from '@/component/GameHud.vue'
import type {GameStageProps} from '@/type/game'
import ActiveRound from '@/game/speed-tap/component/ActiveRound.vue'
import ConfettiCanvas from '@/game/speed-tap/component/ConfettiCanvas.vue'
import CountdownScreen from '@/game/speed-tap/component/CountdownScreen.vue'
import ResultsSummary from '@/game/speed-tap/component/ResultsSummary.vue'
import RoundOptionsModal from '@/game/speed-tap/component/RoundOptionsModal.vue'
import StartScreen from '@/game/speed-tap/component/StartScreen.vue'
import {useSpeedTapSession} from '@/game/speed-tap/composable/useSpeedTapSession'
import {useSpeedTapSettings} from '@/game/speed-tap/composable/useSpeedTapSettings'
import {SPEED_TAP_PALETTE} from '@/game/speed-tap/constant/palette'
import {useSpeedTapLocale} from './locale'

defineProps<GameStageProps>()

const {copy, formatText} = useSpeedTapLocale()
const {preferences} = useSpeedTapSettings()

const isOptionsModalOpen = ref(false)
const activePointerIdentifiers = ref<Set<number>>(new Set())

const confettiCanvasReference = ref<InstanceType<typeof ConfettiCanvas> | null>(null)
const activeRoundReference = ref<InstanceType<typeof ActiveRound> | null>(null)

const session = useSpeedTapSession({
	onTapBurst(clientX, clientY) {
		if(!preferences.showConfetti) {
			return
		}
		if(clientX !== undefined && clientY !== undefined) {
			confettiCanvasReference.value?.burstAt(clientX, clientY)
			return
		}
		const centerCoordinates = activeRoundReference.value?.getTargetCenter()
		if(centerCoordinates) {
			confettiCanvasReference.value?.burstAt(centerCoordinates.x, centerCoordinates.y)
		}
	},
	onRecordCelebration() {
		if(preferences.showConfetti) {
			confettiCanvasReference.value?.celebrateRecord()
		}
	},
})

watch(isOptionsModalOpen, (isOpen) => {
	if(isOpen && (session.phase.value === 'playing' || session.phase.value === 'countdown')) {
		activePointerIdentifiers.value.clear()
		session.cancelRound()
	}
})

const paletteVariables = computed(() => ({
	'--speed-tap-bg-top': SPEED_TAP_PALETTE.backdropTop,
	'--speed-tap-bg-bottom': SPEED_TAP_PALETTE.backdropBottom,
	'--speed-tap-accent': SPEED_TAP_PALETTE.accentPrimary,
	'--speed-tap-border': SPEED_TAP_PALETTE.accentBorder,
	'--speed-tap-target-surface': SPEED_TAP_PALETTE.targetSurface,
	'--speed-tap-target-text': SPEED_TAP_PALETTE.targetText,
	'--speed-tap-badge-surface': SPEED_TAP_PALETTE.badgeSurface,
	'--speed-tap-badge-text': SPEED_TAP_PALETTE.badgeText,
	'--speed-tap-card-overlay': SPEED_TAP_PALETTE.cardOverlay,
}))

function beginNewRound(): void {
	activePointerIdentifiers.value.clear()
	session.startRound()
}

function registerTargetPointerDown(event: PointerEvent): void {
	if(session.phase.value !== 'playing') {
		return
	}
	if(activePointerIdentifiers.value.has(event.pointerId)) {
		return
	}
	activePointerIdentifiers.value.add(event.pointerId)
	session.recordTap(event.clientX, event.clientY)
}

function registerArenaPointerDown(event: PointerEvent): void {
	if(!preferences.allowScreenWideTap || session.phase.value !== 'playing') {
		return
	}
	if(activeRoundReference.value?.isTargetElement(event.target)) {
		return
	}
	if(activePointerIdentifiers.value.has(event.pointerId)) {
		return
	}
	activePointerIdentifiers.value.add(event.pointerId)
	session.recordTap(event.clientX, event.clientY)
}

function releaseActivePointer(event: PointerEvent): void {
	activePointerIdentifiers.value.delete(event.pointerId)
}

function completeCurrentRound(): void {
	activePointerIdentifiers.value.clear()
	session.finishRound()
}

function openRoundOptions(): void {
	isOptionsModalOpen.value = true
}

function closeRoundOptions(): void {
	isOptionsModalOpen.value = false
}
</script>

<template>
	<GameHud :game-id="gameId" :style="paletteVariables">
		<template #controls>
			<div class="best-score-pill" role="status">
				{{
					formatText(copy.play.bestScore, {
						score: session.highScore.value,
					})
				}}
			</div>

			<button
				type="button"
				class="options-trigger"
				:aria-label="copy.settings.openOptionsAria"
				@click="openRoundOptions"
				@pointerdown.stop
			>
				<svg class="sliders-icon" viewBox="0 0 24 24" aria-hidden="true">
					<line x1="4" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
					<circle cx="9" cy="6" r="2.5" fill="currentColor"/>
					<line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
					<circle cx="15" cy="12" r="2.5" fill="currentColor"/>
					<line x1="4" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
					<circle cx="10" cy="18" r="2.5" fill="currentColor"/>
				</svg>
			</button>
		</template>

		<div
			class="speed-tap-stage"
			@pointerup="releaseActivePointer"
			@pointercancel="releaseActivePointer"
		>
			<ConfettiCanvas ref="confettiCanvasReference"/>

			<Teleport to="body">
				<RoundOptionsModal v-if="isOptionsModalOpen" @closed="closeRoundOptions"/>
			</Teleport>

			<div
				class="play-arena"
				:class="{'is-screen-wide': preferences.allowScreenWideTap && session.phase.value === 'playing'}"
				@pointerdown="registerArenaPointerDown"
			>
				<StartScreen v-if="session.phase.value === 'start'" @start="beginNewRound"/>

				<CountdownScreen
					v-else-if="session.phase.value === 'countdown'"
					:countdown-value="session.countdownValue.value"
				/>

				<ActiveRound
					v-else-if="session.phase.value === 'playing'"
					ref="activeRoundReference"
					:active-pointer-count="activePointerIdentifiers.size"
					:allow-screen-wide-tap="preferences.allowScreenWideTap"
					:formatted-clock="session.formattedClock.value"
					:is-unlimited="session.isUnlimited.value"
					:progress="session.timerProgress.value"
					:round-duration-seconds="session.actualRoundSeconds.value"
					:score="session.score.value"
					:show-progress-ring="preferences.showProgressRing"
					:show-rhythm-graph="preferences.showRhythmGraph"
					:tap-buckets="session.tapBuckets.value"
					@target-press-start="registerTargetPointerDown"
					@target-press-end="releaseActivePointer"
					@finish-round="completeCurrentRound"
				/>

				<ResultsSummary
					v-else
					:is-new-record="session.isNewRecord.value"
					:is-super-fast-pace="session.isSuperFastPace.value"
					:rank="session.milestoneRank.value"
					:round-duration-seconds="session.actualRoundSeconds.value"
					:score="session.score.value"
					:show-milestone-ranks="preferences.showMilestoneRanks"
					:show-rhythm-graph="preferences.showRhythmGraph"
					:tap-buckets="session.tapBuckets.value"
					@play-again="beginNewRound"
				/>
			</div>
		</div>
	</GameHud>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.speed-tap-stage {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	background: linear-gradient(180deg, var(--speed-tap-bg-top) 0%, var(--speed-tap-bg-bottom) 100%);
	color: #ffffff;
	overflow: hidden;
	user-select: none;
	-webkit-user-select: none;
}

.best-score-pill {
	color: #ffffff;
	padding: 0.45rem 1.15rem;
	border: 3px solid var(--speed-tap-border);
	border-bottom-width: 5px;
	border-radius: 999px;
	background: var(--speed-tap-card-overlay);
	font-size: 1rem;
	font-weight: 800;
	letter-spacing: 0.02em;
}

.options-trigger {
	width: 2.65rem;
	height: 2.65rem;
	border: 3px solid var(--speed-tap-border);
	border-bottom-width: 5px;
	border-radius: 999px;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	display: inline-flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.options-trigger:active {
	transform: scale(0.92) translateY(2px);
}

.sliders-icon {
	width: 1.35rem;
	height: 1.35rem;
}

.play-arena {
	position: relative;
	z-index: 4;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: calc(5.5rem + env(safe-area-inset-top, 0rem)) 1.5rem calc(1.5rem + env(safe-area-inset-bottom, 0rem));
}

.play-arena.is-screen-wide {
	touch-action: none;
	cursor: pointer;
}
</style>
