<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import GameHud from '@/component/GameHud.vue'
import GameStartScreen from '@/component/GameStartScreen.vue'
import LevelComplete from '@/component/overlay/LevelComplete.vue'
import ProceduralBackdrop from '@/component/ProceduralBackdrop.vue'
import TriggerGameOptions from '@/component/TriggerGameOptions.vue'
import {useParentalSession} from '@/composable/useParentalSession'
import {STAR_RACER_BACKDROP_ELEVATION_RATIO} from '@/constant/interface'
import type {GameStageProps} from '@/type/game'
import ModalStarRacerOptions from './component/ModalStarRacerOptions.vue'
import ModalVehiclePicker from './component/ModalVehiclePicker.vue'
import PedalArrow from './component/PedalArrow.vue'
import SpringFlipTrigger from './component/SpringFlipTrigger.vue'
import StarItem from './component/StarItem.vue'
import {useStarRacerSession} from './composable/useStarRacerSession'
import {useStarRacerSettings} from './composable/useStarRacerSettings'
import {resolveVehicleWorldTheme} from './constant/environments'
import {resolveObstacleComponent} from './constant/obstacles'
import {STAR_RACER_PALETTE} from './constant/palette'
import {
	CAR_PORTRAIT_SCREEN_ANCHOR_RATIO,
	CAR_SCREEN_ANCHOR_RATIO,
	TRACK_MAXIMUM_ASPECT_RATIO,
	TRACK_MINIMUM_ASPECT_RATIO,
	TRACK_REFERENCE_ASPECT_RATIO,
	TRACK_VIEWBOX_HEIGHT,
} from './constant/physics'
import {createVehiclePreviewState, resolveVehicleDefinition} from './constant/vehicles'
import {useStarRacerLocale} from './locale'

defineProps<GameStageProps>()

const {copy, formatText} = useStarRacerLocale()
const {isGamePaused} = useParentalSession()
const {preferences} = useStarRacerSettings()

const isOptionsModalOpen = ref(false)
const isVehiclePickerOpen = ref(false)
const reversePointerIds = ref<Set<number>>(new Set())
const forwardPointerIds = ref<Set<number>>(new Set())
const hopPointerIds = ref<Set<number>>(new Set())
const isSpringPressed = ref(false)
const pressedArrowKeys = ref<Set<string>>(new Set())
const stageReference = ref<HTMLElement | null>(null)
const viewportAspectRatio = ref(TRACK_REFERENCE_ASPECT_RATIO)
const isPortraitViewport = computed(() => viewportAspectRatio.value < 1)
const screenAnchorRatio = computed(() =>
	isPortraitViewport.value ? CAR_PORTRAIT_SCREEN_ANCHOR_RATIO : CAR_SCREEN_ANCHOR_RATIO,
)
const trackViewBoxHeight = computed(() => {
	if(viewportAspectRatio.value >= 1) {
		return TRACK_VIEWBOX_HEIGHT
	}
	// Zoom out smoothly on portrait screens so the vehicle, hills, and obstacles feel smaller
	const portraitZoomOutFactor = Math.min(1.42, 1 / Math.max(0.62, viewportAspectRatio.value))
	return Math.round(TRACK_VIEWBOX_HEIGHT * portraitZoomOutFactor)
})
const trackViewBoxWidth = computed(() =>
	Math.round(trackViewBoxHeight.value * viewportAspectRatio.value),
)
const trackViewBoxOriginY = computed(() => -(trackViewBoxHeight.value - TRACK_VIEWBOX_HEIGHT))

const activeVehicle = computed(() => resolveVehicleDefinition(preferences.vehicle))
const activeWorldTheme = computed(() => resolveVehicleWorldTheme(preferences.vehicle))
const vehiclePreviewState = createVehiclePreviewState()

const isReversePressed = computed(
	() => reversePointerIds.value.size > 0 || pressedArrowKeys.value.has('ArrowLeft'),
)
const isForwardPressed = computed(
	() => forwardPointerIds.value.size > 0 || pressedArrowKeys.value.has('ArrowRight'),
)
const isHopPressed = computed(
	() => hopPointerIds.value.size > 0 || pressedArrowKeys.value.has('ArrowUp'),
)

const session = useStarRacerSession(
	screenAnchorRatio,
	trackViewBoxWidth,
	trackViewBoxHeight,
)
const carScreenX = computed(() => trackViewBoxWidth.value * screenAnchorRatio.value)

const paletteVariables = computed(() => ({
	'--star-racer-sky-top': activeWorldTheme.value.backdropPalette.skyTop,
	'--star-racer-sky-bottom': activeWorldTheme.value.backdropPalette.skyBottom,
	'--star-racer-hill-border': activeWorldTheme.value.hudAccentBorder,
	'--star-racer-badge-overlay': STAR_RACER_PALETTE.badgeOverlay,
}))

function syncPedalActiveStates(): void {
	session.setReverseActive(isReversePressed.value)
	session.setForwardActive(isForwardPressed.value)
}

function clearAllPedalInputs(): void {
	reversePointerIds.value.clear()
	forwardPointerIds.value.clear()
	hopPointerIds.value.clear()
	pressedArrowKeys.value.clear()
	session.clearPedalInputs()
}

watch([isOptionsModalOpen, isVehiclePickerOpen, isGamePaused], ([optionsOpen, pickerOpen, isPaused]) => {
	if(optionsOpen || pickerOpen || isPaused) {
		clearAllPedalInputs()
	}
})

watch(
	() => session.phase.value,
	(currentPhase) => {
		if(currentPhase !== 'playing') {
			clearAllPedalInputs()
		}
	},
)

function beginReversePress(event: PointerEvent): void {
	reversePointerIds.value.add(event.pointerId)
	syncPedalActiveStates()
}

function endReversePress(event: PointerEvent): void {
	reversePointerIds.value.delete(event.pointerId)
	syncPedalActiveStates()
}

function beginForwardPress(event: PointerEvent): void {
	forwardPointerIds.value.add(event.pointerId)
	syncPedalActiveStates()
}

function endForwardPress(event: PointerEvent): void {
	forwardPointerIds.value.delete(event.pointerId)
	syncPedalActiveStates()
}

function beginHopPress(event: PointerEvent): void {
	hopPointerIds.value.add(event.pointerId)
	session.triggerHop()
}

function endHopPress(event: PointerEvent): void {
	hopPointerIds.value.delete(event.pointerId)
}

function activateSpringFlip(): void {
	isSpringPressed.value = true
	session.triggerRightingFlip()
	window.setTimeout(() => {
		isSpringPressed.value = false
	}, 140)
}

function beginArrowKeyPress(event: KeyboardEvent): void {
	if(
		session.phase.value !== 'playing' ||
		isOptionsModalOpen.value ||
		isVehiclePickerOpen.value ||
		isGamePaused.value
	) {
		return
	}
	if((event.code === 'Space' || event.key === ' ') && session.isUpsideDown.value) {
		event.preventDefault()
		if(!event.repeat) {
			activateSpringFlip()
		}
		return
	}
	if(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'ArrowUp') {
		return
	}
	if(event.key === 'ArrowUp' && !preferences.showHopControl) {
		return
	}

	event.preventDefault()
	if(event.repeat || pressedArrowKeys.value.has(event.key)) {
		return
	}

	pressedArrowKeys.value.add(event.key)
	if(event.key === 'ArrowUp') {
		session.triggerHop()
		return
	}
	syncPedalActiveStates()
}

function endArrowKeyPress(event: KeyboardEvent): void {
	if(!pressedArrowKeys.value.has(event.key)) {
		return
	}
	pressedArrowKeys.value.delete(event.key)
	syncPedalActiveStates()
}

function beginStarRacer(): void {
	clearAllPedalInputs()
	session.startGame()
}

function resumeStarRacer(): void {
	clearAllPedalInputs()
	session.resumeGame()
}

function updateViewportOrientation(): void {
	const bounds = stageReference.value?.getBoundingClientRect()
	const width = bounds && bounds.width > 0 ? bounds.width : window.innerWidth
	const height = bounds && bounds.height > 0 ? bounds.height : window.innerHeight
	const rawRatio = width / Math.max(1, height)
	viewportAspectRatio.value = Math.min(
		TRACK_MAXIMUM_ASPECT_RATIO,
		Math.max(TRACK_MINIMUM_ASPECT_RATIO, rawRatio),
	)
}

onMounted(() => {
	updateViewportOrientation()
	window.addEventListener('resize', updateViewportOrientation)
	window.addEventListener('keydown', beginArrowKeyPress)
	window.addEventListener('keyup', endArrowKeyPress)
	window.addEventListener('blur', clearAllPedalInputs)
})

onUnmounted(() => {
	window.removeEventListener('resize', updateViewportOrientation)
	window.removeEventListener('keydown', beginArrowKeyPress)
	window.removeEventListener('keyup', endArrowKeyPress)
	window.removeEventListener('blur', clearAllPedalInputs)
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
					formatText(copy.play.starsBadge, {
						collected: session.starsInLevel.value,
						target: session.levelStarQuota.value,
					})
				}}
			</div>

			<div class="hud-pill" role="status">
				{{ formatText(copy.play.bestScore, {score: session.highScore.value}) }}
			</div>

			<button
				type="button"
				class="vehicle-trigger"
				:aria-label="copy.vehiclePicker.openAria"
				@click="isVehiclePickerOpen = true"
				@pointerdown.stop
			>
				<svg
					class="vehicle-trigger-svg"
					:viewBox="activeVehicle.previewViewBox"
					aria-hidden="true"
				>
					<component :is="activeVehicle.component" :vehicle="vehiclePreviewState" :screen-x="0"/>
				</svg>
			</button>

			<TriggerGameOptions
				:aria-label="copy.settings.openOptionsAria"
				:border-color="activeWorldTheme.hudAccentBorder"
				:text-color="activeWorldTheme.hudAccentText"
				@activate="isOptionsModalOpen = true"
			/>
		</template>

		<div ref="stageReference" class="star-racer-stage">
			<ProceduralBackdrop
				:seed="301 + session.level.value"
				:scroll-distance="session.vehicle.worldX * 0.45"
				:palette="activeWorldTheme.backdropPalette"
				:scenery-variant="activeWorldTheme.sceneryVariant"
				:elevation-ratio="STAR_RACER_BACKDROP_ELEVATION_RATIO"
				time-of-day="day"
			/>

			<svg
				class="track-canvas"
				:viewBox="`0 ${trackViewBoxOriginY} ${trackViewBoxWidth} ${trackViewBoxHeight}`"
				preserveAspectRatio="xMidYMid slice"
				aria-hidden="true"
			>
				<!-- Foreground Rolling Track Surface -->
				<path
					:d="session.terrainPath.value"
					:fill="activeWorldTheme.trackFill"
					:stroke="activeWorldTheme.trackBorder"
					stroke-width="11"
					stroke-linejoin="round"
				/>

				<!-- Optional Alternating Racing Kerb Rim Along Top Edge -->
				<path
					v-if="activeWorldTheme.trackKerbBase"
					:d="session.terrainPath.value"
					fill="none"
					:stroke="activeWorldTheme.trackKerbBase"
					stroke-width="6.5"
					stroke-linejoin="round"
				/>
				<path
					v-if="activeWorldTheme.trackKerbStripe"
					:d="session.terrainPath.value"
					fill="none"
					:stroke="activeWorldTheme.trackKerbStripe"
					stroke-width="6.5"
					stroke-dasharray="38 38"
					:stroke-dashoffset="(session.cameraWorldX.value % 76).toFixed(1)"
					stroke-linejoin="round"
				/>

				<!-- Vehicle-Themed Track Obstacles -->
				<component
					:is="resolveObstacleComponent(obstacle.kind)"
					v-for="obstacle in session.obstacles.value"
					:key="`obstacle-${obstacle.id}`"
					:obstacle="obstacle"
					:camera-world-x="session.cameraWorldX.value"
					:opacity="obstacle.opacity.toFixed(2)"
				/>

				<!-- Floating Collectible Stars -->
				<StarItem
					v-for="star in session.stars.value"
					:key="star.id"
					:star="star"
					:camera-world-x="session.cameraWorldX.value"
				/>

				<!-- Rising & Fading World-Space Exhaust Smoke Puffs -->
				<g
					v-for="puff in session.smokePuffs.value"
					:key="`smoke-${puff.id}`"
					:transform="`translate(${(puff.worldX - session.cameraWorldX.value).toFixed(1)}, ${puff.worldY.toFixed(1)})`"
					:opacity="Math.max(0, puff.opacity).toFixed(2)"
					class="exhaust-smoke-puff"
				>
					<circle
						cx="0"
						cy="0"
						:r="puff.radius.toFixed(1)"
						:fill="STAR_RACER_PALETTE.tractorSmoke"
						:stroke="STAR_RACER_PALETTE.carBorder"
						stroke-width="4"
					/>
				</g>

				<!-- Selected Cartoon Vehicle -->
				<component :is="activeVehicle.component" :vehicle="session.vehicle" :screen-x="carScreenX"/>
			</svg>

			<Teleport to="body">
				<ModalVehiclePicker
					v-if="isVehiclePickerOpen"
					@closed="isVehiclePickerOpen = false"
				/>

				<ModalStarRacerOptions
					v-if="isOptionsModalOpen"
					@closed="isOptionsModalOpen = false"
				/>
			</Teleport>

			<!-- Start / Resume Screen -->
			<GameStartScreen
				v-if="session.phase.value === 'start'"
				placement="bottom"
				size="large"
				:can-resume="session.hasResumableGame.value"
				:start-text="copy.play.startAction"
				:resume-aria-text="copy.play.resumeAction"
				:accent-border-color="activeWorldTheme.hudAccentBorder"
				:accent-text-color="activeWorldTheme.hudAccentText"
				@start="beginStarRacer"
				@resume="resumeStarRacer"
			>
				<template #footer>
					<p class="prompt-line">{{ copy.play.taglinePrimary }}</p>
					<p class="prompt-line">{{ copy.play.taglineSecondary }}</p>
				</template>
			</GameStartScreen>

			<!-- Strictly Three Pedal Controls During Active Play -->
			<template v-else-if="session.phase.value === 'playing'">
				<div v-if="preferences.showHopControl" class="pedal-cluster is-left">
					<PedalArrow
						action="hop"
						:aria-label="copy.play.hopAria"
						:is-pressed="isHopPressed"
						@press-start="beginHopPress"
						@press-end="endHopPress"
					/>
				</div>

				<div v-if="session.isUpsideDown.value" class="pedal-cluster is-center">
					<SpringFlipTrigger
						:aria-label="copy.play.flipRightAria"
						:is-pressed="isSpringPressed"
						@activate="activateSpringFlip"
					/>
				</div>

				<div class="pedal-cluster is-right">
					<PedalArrow
						action="reverse"
						:aria-label="copy.play.reverseAria"
						:is-pressed="isReversePressed"
						@press-start="beginReversePress"
						@press-end="endReversePress"
					/>
					<PedalArrow
						action="forward"
						:aria-label="copy.play.forwardAria"
						:is-pressed="isForwardPressed"
						@press-start="beginForwardPress"
						@press-end="endForwardPress"
					/>
				</div>
			</template>

			<!-- Stage Complete Celebration -->
			<LevelComplete
				v-else
				:title="formatText(copy.play.levelCompleteTitle, {level: session.level.value})"
				:subtitle="copy.play.levelCompleteSubtitle"
				:player-greeting-template="copy.play.wellDonePlayer"
				:countdown-seconds="session.levelCompleteRemainingSeconds.value"
			/>
		</div>
	</GameHud>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.star-racer-stage {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	background: linear-gradient(180deg, var(--star-racer-sky-top) 0%, var(--star-racer-sky-bottom) 100%);
	color: #ffffff;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
}

.track-canvas {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	display: block;
	pointer-events: none;
}

.hud-pill {
	padding: 0.45rem 1.05rem;
	border-radius: 999px;
	border: 3px solid var(--star-racer-hill-border);
	border-bottom-width: 5px;
	background: var(--star-racer-badge-overlay);
	color: #ffffff;
	font-size: 0.96rem;
	font-weight: 700;
	white-space: nowrap;
}

.vehicle-trigger {
	pointer-events: auto;
	width: 4.1rem;
	height: 2.85rem;
	padding: 0.2rem 0.4rem;
	border-radius: 999px;
	border: 3px solid var(--star-racer-hill-border);
	border-bottom-width: 5px;
	background: #ffffff;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	touch-action: manipulation;
	-webkit-tap-highlight-color: transparent;
	transition: transform 110ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.vehicle-trigger:active {
	transform: scale(0.92) translateY(2px);
}

.vehicle-trigger-svg {
	width: 100%;
	height: 100%;
	overflow: visible;
}

.prompt-line {
	margin: 0;
	font-size: 1.3rem;
	font-weight: 700;
	line-height: 1.35;
	text-shadow: 0 2px 0 rgba(15, 23, 42, 0.32);
}

.pedal-cluster {
	position: absolute;
	bottom: max(18px, env(safe-area-inset-bottom));
	z-index: 8;
	display: flex;
	align-items: center;
	gap: 16px;
	pointer-events: none;
}

.pedal-cluster.is-left {
	left: max(20px, env(safe-area-inset-left));
}

.pedal-cluster.is-center {
	left: 50%;
	transform: translateX(-50%);
}

.pedal-cluster.is-right {
	right: max(20px, env(safe-area-inset-right));
}

@media (orientation: portrait) {
	.pedal-cluster.is-center {
		bottom: clamp(154px, 25vh, 220px);
	}
}
</style>
