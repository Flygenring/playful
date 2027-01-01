<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import ArrowPedal from '@/component/control/ArrowPedal.vue'
import GameHud from '@/component/GameHud.vue'
import GameStartScreen from '@/component/GameStartScreen.vue'
import LevelComplete from '@/component/overlay/LevelComplete.vue'
import ProceduralBackdrop from '@/component/ProceduralBackdrop.vue'
import TriggerGameOptions from '@/component/TriggerGameOptions.vue'
import {useActivePointers} from '@/composable/input/useActivePointers'
import {useKeyboardState} from '@/composable/input/useKeyboardState'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {buildCssVariables} from '@/engine/styleVariables'
import type {GameStageProps} from '@/type/game'
import Options from './component/Options.vue'
import SpringFlipTrigger from './component/SpringFlipTrigger.vue'
import TrackCanvas from './component/TrackCanvas.vue'
import VehiclePicker from './component/VehiclePicker.vue'
import {useStarRacerSession} from './composable/useStarRacerSession'
import {useStarRacerSettings} from './composable/useStarRacerSettings'
import {useTrackViewport} from './composable/useTrackViewport'
import {resolveVehicleWorldTheme} from './constant/environments'
import {STAR_RACER_PALETTE} from './constant/palette'
import {BACKDROP_ELEVATION_RATIO} from './constant/physics'
import {createVehiclePreviewState, resolveVehicleDefinition} from './constant/vehicles'
import {useStarRacerLocale} from './locale'

const paletteVariables = computed(() =>
	buildCssVariables('star-racer', {
		skyTop: activeWorldTheme.value.backdropPalette.skyTop,
		skyBottom: activeWorldTheme.value.backdropPalette.skyBottom,
		hillBorder: activeWorldTheme.value.hudAccentBorder,
		badgeOverlay: STAR_RACER_PALETTE.badgeOverlay,
	}),
)

defineProps<GameStageProps>()

const {copy, formatText} = useStarRacerLocale()
const {isGamePaused} = useParentalSession()
const {preferences} = useStarRacerSettings()

const isOptionsModalOpen = ref(false)
const isVehiclePickerOpen = ref(false)
const reversePointers = useActivePointers()
const forwardPointers = useActivePointers()
const hopPointers = useActivePointers()
const isSpringPressed = ref(false)
const stageReference = ref<HTMLElement | null>(null)

const {
	screenAnchorRatio,
	trackViewBoxWidth,
	trackViewBoxHeight,
	trackViewBoxOriginY,
	vehicleScreenX,
} = useTrackViewport(stageReference)

const activeVehicle = computed(() => resolveVehicleDefinition(preferences.vehicle))
const activeWorldTheme = computed(() => resolveVehicleWorldTheme(preferences.vehicle))
const vehiclePreviewState = createVehiclePreviewState()

const session = useStarRacerSession(
	screenAnchorRatio,
	trackViewBoxWidth,
	trackViewBoxHeight,
)

const isInputEnabled = computed(
	() =>
		session.phase.value === 'playing' &&
		!isOptionsModalOpen.value &&
		!isVehiclePickerOpen.value &&
		!isGamePaused.value,
)

const {isKeyPressed, clearPressedKeys} = useKeyboardState({
	keys: Array.of('ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', ' '),
	isEnabled: isInputEnabled,
	onKeyDown(event) {
		if(event.code === 'Space' || event.key === ' ') {
			if(session.isUpsideDown.value) {
				activateSpringFlip()
			}
			return true
		}
		if(event.key === 'ArrowUp') {
			if(preferences.showHopControl) {
				session.triggerHop()
			} else {
				return true
			}
		}
	},
})

const isReversePressed = computed(() => reversePointers.isActive.value || isKeyPressed('ArrowLeft'))
const isForwardPressed = computed(() => forwardPointers.isActive.value || isKeyPressed('ArrowRight'))
const isHopPressed = computed(() => hopPointers.isActive.value || isKeyPressed('ArrowUp'))

watch([isReversePressed, isForwardPressed], ([reverse, forward]) => {
	session.setReverseActive(reverse)
	session.setForwardActive(forward)
})

function clearAllPedalInputs(): void {
	reversePointers.clear()
	forwardPointers.clear()
	hopPointers.clear()
	clearPressedKeys()
	session.clearPedalInputs()
}

watch(isInputEnabled, (enabled) => {
	if(!enabled) {
		clearAllPedalInputs()
	}
})

function beginReversePress(event: PointerEvent): void {
	reversePointers.track(event.pointerId)
}

function endReversePress(event: PointerEvent): void {
	reversePointers.release(event.pointerId)
}

function beginForwardPress(event: PointerEvent): void {
	forwardPointers.track(event.pointerId)
}

function endForwardPress(event: PointerEvent): void {
	forwardPointers.release(event.pointerId)
}

function beginHopPress(event: PointerEvent): void {
	hopPointers.track(event.pointerId)
	session.triggerHop()
}

function endHopPress(event: PointerEvent): void {
	hopPointers.release(event.pointerId)
}

function activateSpringFlip(): void {
	isSpringPressed.value = true
	session.triggerRightingFlip()
	window.setTimeout(() => {
		isSpringPressed.value = false
	}, 140)
}

function beginStarRacer(): void {
	clearAllPedalInputs()
	session.startGame()
}

function resumeStarRacer(): void {
	clearAllPedalInputs()
	session.resumeGame()
}
</script>

<template>
	<GameHud :game-id="gameId" :style="paletteVariables">
		<template #controls>
			<div v-if="session.phase.value !== 'start'" class="game-hud-pill star-racer-pill" role="status">
				{{ formatText(copy.play.levelBadge, {level: session.level.value}) }}
			</div>

			<div v-if="session.phase.value !== 'start'" class="game-hud-pill star-racer-pill" role="status">
				{{
					formatText(copy.play.starsBadge, {
						collected: session.starsInLevel.value,
						target: session.levelStarQuota.value,
					})
				}}
			</div>

			<div class="game-hud-pill star-racer-pill" role="status">
				{{ formatText(copy.play.bestScore, {score: session.highScore.value}) }}
			</div>

			<button
				type="button"
				class="vehicle-trigger tactile-press"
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

		<div ref="stageReference" class="game-stage-surface star-racer-stage">
			<ProceduralBackdrop
				:seed="301 + session.level.value"
				:scroll-distance="session.vehicle.worldX * 0.45"
				:palette="activeWorldTheme.backdropPalette"
				:scenery-variant="activeWorldTheme.sceneryVariant"
				:elevation-ratio="BACKDROP_ELEVATION_RATIO"
				time-of-day="day"
			/>

			<TrackCanvas
				:view-box-origin-y="trackViewBoxOriginY"
				:view-box-width="trackViewBoxWidth"
				:view-box-height="trackViewBoxHeight"
				:terrain-path="session.terrainPath.value"
				:world-theme="activeWorldTheme"
				:obstacles="session.obstacles.value"
				:stars="session.stars.value"
				:smoke-puffs="session.smokePuffs.value"
				:camera-world-x="session.cameraWorldX.value"
				:active-vehicle="activeVehicle"
				:vehicle="session.vehicle"
				:vehicle-screen-x="vehicleScreenX"
			/>

			<Teleport to="body">
				<VehiclePicker v-if="isVehiclePickerOpen" @closed="isVehiclePickerOpen = false"/>
				<Options v-if="isOptionsModalOpen" @closed="isOptionsModalOpen = false"/>
			</Teleport>

			<!-- Start / Resume Screen -->
			<GameStartScreen
				v-if="session.phase.value === 'start'"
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
					<p class="game-prompt-line star-racer-prompt">{{ copy.play.taglinePrimary }}</p>
					<p class="game-prompt-line star-racer-prompt">{{ copy.play.taglineSecondary }}</p>
				</template>
			</GameStartScreen>

			<!-- Strictly Three Pedal Controls During Active Play -->
			<template v-else-if="session.phase.value === 'playing'">
				<div v-if="preferences.showHopControl" class="pedal-cluster is-left">
					<ArrowPedal
						direction="up"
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
					<ArrowPedal
						direction="left"
						:aria-label="copy.play.reverseAria"
						:is-pressed="isReversePressed"
						@press-start="beginReversePress"
						@press-end="endReversePress"
					/>
					<ArrowPedal
						direction="right"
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
	align-items: center;
	justify-content: center;
	background: linear-gradient(180deg, var(--star-racer-sky-top) 0%, var(--star-racer-sky-bottom) 100%);
	touch-action: none;
}

.star-racer-pill {
	border-color: var(--star-racer-hill-border);
	background: var(--star-racer-badge-overlay);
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
}

.vehicle-trigger-svg {
	width: 100%;
	height: 100%;
	overflow: visible;
}

.star-racer-prompt {
	text-shadow: var(--shadow-text-sm);
}

@media (orientation: portrait) {
	.pedal-cluster.is-center {
		bottom: clamp(154px, 25vh, 220px);
	}
}
</style>
