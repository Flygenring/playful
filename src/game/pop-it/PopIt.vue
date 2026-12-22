<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import GameHud from '@/component/GameHud.vue'
import {useParentalSession} from '@/composable/useParentalSession'
import type {GameStageProps} from '@/type/game'
import BalloonItem from './component/BalloonItem.vue'
import BubbleItem from './component/BubbleItem.vue'
import ConfettiCanvas from './component/ConfettiCanvas.vue'
import PopItOptionsModal from './component/PopItOptionsModal.vue'
import {usePopItSession} from './composable/usePopItSession'
import {usePopItSettings} from './composable/usePopItSettings'
import {POP_IT_PALETTE} from './constant/palette'
import {usePopItLocale} from './locale'

defineProps<GameStageProps>()

const {copy, formatText} = usePopItLocale()
const {settings} = useParentalSession()
const {preferences} = usePopItSettings()

const isOptionsModalOpen = ref(false)
const stageReference = ref<HTMLElement | null>(null)
const confettiCanvasReference = ref<InstanceType<typeof ConfettiCanvas> | null>(null)
const activeDragPointerIds = ref<Set<number>>(new Set())

const stageDimensions = ref({
	width: typeof window !== 'undefined' ? window.innerWidth : 1024,
	height: typeof window !== 'undefined' ? window.innerHeight : 768,
})

function syncStageDimensions(): void {
	const element = stageReference.value
	if(!element) {
		stageDimensions.value = {width: window.innerWidth, height: window.innerHeight}
		return
	}
	const bounds = element.getBoundingClientRect()
	stageDimensions.value = {
		width: Math.max(1, bounds.width || window.innerWidth),
		height: Math.max(1, bounds.height || window.innerHeight),
	}
}

const session = usePopItSession(stageDimensions, {
	onPopConfetti(x, y, particleCount) {
		if(!preferences.showConfetti) {
			return
		}
		const bounds = stageReference.value?.getBoundingClientRect()
		const clientX = (bounds?.left ?? 0) + x
		const clientY = (bounds?.top ?? 0) + y
		confettiCanvasReference.value?.burstAt(clientX, clientY, particleCount)
	},
})

watch(isOptionsModalOpen, (isOpen) => {
	if(isOpen) {
		activeDragPointerIds.value.clear()
	}
})

const paletteVariables = computed(() => ({
	'--pop-it-bg-top': POP_IT_PALETTE.backdropTop,
	'--pop-it-bg-bottom': POP_IT_PALETTE.backdropBottom,
	'--pop-it-accent': POP_IT_PALETTE.accentPrimary,
	'--pop-it-border': POP_IT_PALETTE.accentBorder,
	'--pop-it-surface': POP_IT_PALETTE.surface,
	'--pop-it-surface-text': POP_IT_PALETTE.surfaceText,
	'--pop-it-card-overlay': POP_IT_PALETTE.cardOverlay,
}))

function toLocalCoordinates(event: PointerEvent): {x: number; y: number} {
	const bounds = stageReference.value?.getBoundingClientRect()
	if(!bounds) {
		return {x: event.clientX, y: event.clientY}
	}
	return {
		x: event.clientX - bounds.left,
		y: event.clientY - bounds.top,
	}
}

function handleStagePointerDown(event: PointerEvent): void {
	if(session.phase.value !== 'playing') {
		return
	}
	activeDragPointerIds.value.add(event.pointerId)
	const {x, y} = toLocalCoordinates(event)
	session.handlePointerTap(x, y)
}

function handleStagePointerMove(event: PointerEvent): void {
	if(session.phase.value !== 'playing' || !activeDragPointerIds.value.has(event.pointerId)) {
		return
	}
	const {x, y} = toLocalCoordinates(event)
	session.handlePointerDrag(x, y)
}

function handleStagePointerEnd(event: PointerEvent): void {
	activeDragPointerIds.value.delete(event.pointerId)
}

function beginPopItGame(): void {
	syncStageDimensions()
	activeDragPointerIds.value.clear()
	session.startGame()
}

function resumePopItGame(): void {
	syncStageDimensions()
	activeDragPointerIds.value.clear()
	session.resumeGame()
}

onMounted(() => {
	syncStageDimensions()
	window.addEventListener('resize', syncStageDimensions)
})

onUnmounted(() => {
	window.removeEventListener('resize', syncStageDimensions)
})
</script>

<template>
	<GameHud :game-id="gameId" :style="paletteVariables">
		<template #controls>
			<div v-if="session.phase.value !== 'start'" class="hud-pill" role="status">
				{{ formatText(copy.play.levelBadge, {level: session.level.value}) }}
			</div>

			<div v-if="session.phase.value !== 'start'" class="hud-pill" role="status">
				{{
					formatText(copy.play.progressBadge, {
						popped: session.poppedInLevel.value,
						target: session.levelQuota.value,
					})
				}}
			</div>

			<div class="hud-pill" role="status">
				{{
					session.phase.value === 'start'
						? formatText(copy.play.bestScore, {score: session.highScore.value})
						: formatText(copy.play.scoreBadge, {score: session.score.value})
				}}
			</div>

			<button
				type="button"
				class="options-trigger"
				:aria-label="copy.settings.openOptionsAria"
				@click="isOptionsModalOpen = true"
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
			ref="stageReference"
			class="pop-it-stage"
			@pointerdown="handleStagePointerDown"
			@pointermove="handleStagePointerMove"
			@pointerup="handleStagePointerEnd"
			@pointercancel="handleStagePointerEnd"
		>
			<ConfettiCanvas ref="confettiCanvasReference"/>

			<Teleport to="body">
				<PopItOptionsModal v-if="isOptionsModalOpen" @closed="isOptionsModalOpen = false"/>
			</Teleport>

			<!-- Start Screen -->
			<div v-if="session.phase.value === 'start'" class="center-panel">
				<button
					v-if="session.hasResumableGame.value"
					type="button"
					class="resume-orb"
					:aria-label="copy.play.resumeAction"
					@click="resumePopItGame"
				>
					<svg viewBox="0 0 100 100" class="resume-play-svg" aria-hidden="true">
						<polygon
							points="38,24 78,50 38,76"
							fill="#ffffff"
							stroke="#0f766e"
							stroke-width="6"
							stroke-linejoin="round"
						/>
					</svg>
				</button>

				<template v-else>
					<p class="prompt-line">
						{{
							preferences.gameMode === 'bubbles'
								? copy.play.bubblesTaglinePrimary
								: copy.play.balloonsTaglinePrimary
						}}
					</p>
					<p class="prompt-line">
						{{
							preferences.gameMode === 'bubbles'
								? copy.play.bubblesTaglineSecondary
								: copy.play.balloonsTaglineSecondary
						}}
					</p>
					<button type="button" class="start-action" @click="beginPopItGame">
						{{ copy.play.startAction }}
					</button>
				</template>
			</div>

			<!-- Active Floating Entities -->
			<template v-else-if="session.phase.value === 'playing'">
				<BubbleItem
					v-for="bubble in session.bubbles.value"
					:key="`bubble-${bubble.id}`"
					:bubble="bubble"
				/>

				<BalloonItem
					v-for="balloon in session.balloons.value"
					:key="`balloon-${balloon.id}`"
					:balloon="balloon"
				/>
			</template>

			<!-- Level Complete Celebration -->
			<div v-else class="center-panel celebration-panel" role="status">
				<p v-if="settings.playerName" class="player-shoutout">
					{{ formatText(copy.play.wellDonePlayer, {name: settings.playerName}) }}
				</p>
				<h2 class="level-complete-title">
					{{ formatText(copy.play.levelCompleteTitle, {level: session.level.value}) }}
				</h2>
				<p class="prompt-line">{{ copy.play.levelCompleteSubtitle }}</p>
			</div>
		</div>
	</GameHud>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.pop-it-stage {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(180deg, var(--pop-it-bg-top) 0%, var(--pop-it-bg-bottom) 100%);
	color: #ffffff;
	overflow: hidden;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
}

.hud-pill {
	color: #ffffff;
	padding: 0.45rem 1.05rem;
	border: 3px solid var(--pop-it-border);
	border-bottom-width: 5px;
	border-radius: 999px;
	background: var(--pop-it-card-overlay);
	font-size: 0.96rem;
	font-weight: 700;
	white-space: nowrap;
}

.options-trigger {
	width: 2.65rem;
	height: 2.65rem;
	border: 3px solid var(--pop-it-border);
	border-bottom-width: 5px;
	border-radius: 999px;
	background: var(--pop-it-surface);
	color: var(--pop-it-surface-text);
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

.center-panel {
	position: relative;
	z-index: 6;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.25rem;
	padding: 1.5rem;
	max-width: 26rem;
	text-align: center;
}

.prompt-line {
	margin: 0;
	font-size: 1.3rem;
	font-weight: 700;
	line-height: 1.35;
	text-shadow: 0 2px 0 rgba(20, 83, 45, 0.28);
}

.player-shoutout {
	margin: 0;
	font-size: 1.35rem;
	font-weight: 800;
	text-shadow: 0 2px 0 rgba(20, 83, 45, 0.28);
}

.level-complete-title {
	margin: 0;
	font-size: clamp(2rem, 5vw, 2.75rem);
	font-weight: 900;
	text-shadow: 0 4px 0 rgba(20, 83, 45, 0.3);
}

.start-action {
	padding: 0.95rem 2.75rem;
	border: 4px solid var(--pop-it-border);
	border-bottom-width: 8px;
	border-radius: 999px;
	background: var(--pop-it-surface);
	color: var(--pop-it-surface-text);
	font-size: 1.25rem;
	font-weight: 900;
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 10px 22px rgba(15, 23, 42, 0.2);
	transition: transform 110ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.start-action:active {
	transform: scale(0.94) translateY(3px);
}

.resume-orb {
	position: relative;
	width: 13.5rem;
	height: 13.5rem;
	padding: 0;
	border: 6px solid #115e59;
	border-bottom-width: 12px;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 24%, #99f6e4 0%, #2dd4bf 36%, #0d9488 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 16px 32px rgba(15, 23, 42, 0.28),
	inset 0 8px 14px rgba(255, 255, 255, 0.65);
	transition: transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.resume-orb::after {
	content: '';
	position: absolute;
	top: 1.15rem;
	left: 2.6rem;
	width: 4.5rem;
	height: 2rem;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.45);
	transform: rotate(-24deg);
	pointer-events: none;
}

.resume-orb:active {
	transform: scale(0.93) translateY(4px);
}

.resume-play-svg {
	width: 6.25rem;
	height: 6.25rem;
	overflow: visible;
	filter: drop-shadow(0 4px 0 rgba(15, 23, 42, 0.24));
}
</style>
