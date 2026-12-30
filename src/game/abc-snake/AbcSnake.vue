<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import ArrowPedal from '@/component/control/ArrowPedal.vue'
import ConfettiCanvas from '@/component/ConfettiCanvas.vue'
import GameHud from '@/component/GameHud.vue'
import GameStartScreen from '@/component/GameStartScreen.vue'
import LevelComplete from '@/component/overlay/LevelComplete.vue'
import TriggerGameOptions from '@/component/TriggerGameOptions.vue'
import {useActivePointers} from '@/composable/input/useActivePointers.ts'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {usePointerInput} from '@/composable/input/usePointerInput.ts'
import {useStageBounds} from '@/composable/input/useStageBounds.ts'
import {buildCssVariables} from '@/engine/styleVariables'
import type {GameStageProps} from '@/type/game'
import LetterBlock from './component/LetterBlock.vue'
import Options from './component/Options.vue'
import SnakeBody from './component/SnakeBody.vue'
import {useAbcSnakeSession} from './composable/useAbcSnakeSession'
import {useAbcSnakeSettings} from './composable/useAbcSnakeSettings'
import {ABC_SNAKE_PALETTE} from './constant/palette'
import {useAbcSnakeLocale} from './locale'

const paletteVariables = computed(() =>
	buildCssVariables('abc-snake', {
		bgTop: ABC_SNAKE_PALETTE.backdropTop,
		bgBottom: ABC_SNAKE_PALETTE.backdropBottom,
		border: ABC_SNAKE_PALETTE.accentBorder,
		cardOverlay: ABC_SNAKE_PALETTE.cardOverlay,
	}),
)

defineProps<GameStageProps>()

const {copy, formatText} = useAbcSnakeLocale()
const {settings, isGamePaused} = useParentalSession()
const {preferences} = useAbcSnakeSettings()

const isOptionsModalOpen = ref(false)
const stageReference = ref<HTMLElement | null>(null)
const confettiCanvasReference = ref<InstanceType<typeof ConfettiCanvas> | null>(null)
const pressedTurnKeys = ref<Set<string>>(new Set())
const leftTurnPointers = useActivePointers()
const rightTurnPointers = useActivePointers()

const {
	dimensions: stageDimensions,
	syncStageBounds,
	toClientCoordinates,
} = useStageBounds(stageReference)

const session = useAbcSnakeSession(stageDimensions, {
	onChompConfetti(x, y, particleCount) {
		if(!preferences.showConfetti) {
			return
		}
		const clientPoint = toClientCoordinates({x, y})
		confettiCanvasReference.value?.burstAt(clientPoint.x, clientPoint.y, particleCount)
	},
	onSequenceCompleteCelebration() {
		if(preferences.showConfetti) {
			confettiCanvasReference.value?.celebrateSides()
		}
	},
})

const isTurnLeftPressed = computed(
	() =>
		leftTurnPointers.isActive.value ||
		pressedTurnKeys.value.has('ArrowLeft') ||
		pressedTurnKeys.value.has('KeyA'),
)
const isTurnRightPressed = computed(
	() =>
		rightTurnPointers.isActive.value ||
		pressedTurnKeys.value.has('ArrowRight') ||
		pressedTurnKeys.value.has('KeyD'),
)

usePointerInput(stageReference, {
	shouldCapturePointer() {
		return session.phase.value === 'playing'
	},
	onPointerStart(state) {
		session.steerTowardPoint({x: state.x, y: state.y})
	},
	onPointerMove(state) {
		session.steerTowardPoint({x: state.x, y: state.y})
	},
	onPointerEnd() {
		session.releasePointerSteering()
	},
})

const startPrimaryTagline = computed(() => {
	if(preferences.gameMode === 'numbers') {
		return copy.value.play.numbersTaglinePrimary
	}
	if(preferences.gameMode === 'free-play') {
		return copy.value.play.freePlayTaglinePrimary
	}
	return copy.value.play.lettersTaglinePrimary
})

const startSecondaryTagline = computed(() => {
	if(preferences.gameMode === 'numbers') {
		return copy.value.play.numbersTaglineSecondary
	}
	if(preferences.gameMode === 'free-play') {
		return copy.value.play.freePlayTaglineSecondary
	}
	return copy.value.play.lettersTaglineSecondary
})

function syncSteeringDirection(): void {
	if(isTurnLeftPressed.value && !isTurnRightPressed.value) {
		session.setKeyboardTurnDirection(-1)
	} else if(isTurnRightPressed.value && !isTurnLeftPressed.value) {
		session.setKeyboardTurnDirection(1)
	} else {
		session.setKeyboardTurnDirection(0)
	}
}

function clearAllTurnInputs(): void {
	leftTurnPointers.clear()
	rightTurnPointers.clear()
	pressedTurnKeys.value.clear()
	session.setKeyboardTurnDirection(0)
}

watch([isOptionsModalOpen, isGamePaused], ([optionsOpen, paused]) => {
	if(optionsOpen || paused) {
		clearAllTurnInputs()
	}
})

watch(
	() => session.phase.value,
	(currentPhase) => {
		if(currentPhase !== 'playing') {
			clearAllTurnInputs()
		}
	},
)

function beginLeftTurnPress(event: PointerEvent): void {
	leftTurnPointers.track(event.pointerId)
	syncSteeringDirection()
}

function endLeftTurnPress(event: PointerEvent): void {
	leftTurnPointers.release(event.pointerId)
	syncSteeringDirection()
}

function beginRightTurnPress(event: PointerEvent): void {
	rightTurnPointers.track(event.pointerId)
	syncSteeringDirection()
}

function endRightTurnPress(event: PointerEvent): void {
	rightTurnPointers.release(event.pointerId)
	syncSteeringDirection()
}

function beginTurnKeyPress(event: KeyboardEvent): void {
	if(session.phase.value !== 'playing' || isOptionsModalOpen.value || isGamePaused.value) {
		return
	}
	if(
		event.code !== 'ArrowLeft' &&
		event.code !== 'ArrowRight' &&
		event.code !== 'KeyA' &&
		event.code !== 'KeyD'
	) {
		return
	}
	event.preventDefault()
	pressedTurnKeys.value.add(event.code)
	syncSteeringDirection()
}

function endTurnKeyPress(event: KeyboardEvent): void {
	if(!pressedTurnKeys.value.has(event.code)) {
		return
	}
	pressedTurnKeys.value.delete(event.code)
	syncSteeringDirection()
}

function beginAbcSnakeGame(): void {
	syncStageBounds()
	clearAllTurnInputs()
	session.startGame()
}

function resumeAbcSnakeGame(): void {
	syncStageBounds()
	clearAllTurnInputs()
	session.resumeGame()
}

onMounted(() => {
	window.addEventListener('keydown', beginTurnKeyPress)
	window.addEventListener('keyup', endTurnKeyPress)
	window.addEventListener('blur', clearAllTurnInputs)
})

onUnmounted(() => {
	window.removeEventListener('keydown', beginTurnKeyPress)
	window.removeEventListener('keyup', endTurnKeyPress)
	window.removeEventListener('blur', clearAllTurnInputs)
})
</script>

<template>
	<GameHud :game-id="gameId" :style="paletteVariables">
		<template #controls>
			<div
				v-if="session.phase.value !== 'start' && !session.isFreePlayMode.value"
				class="game-hud-pill abc-snake-pill"
				role="status"
			>
				{{ formatText(copy.play.nextBadge, {symbol: session.nextTargetSymbol.value}) }}
			</div>

			<div
				v-if="session.phase.value !== 'start' && !session.isFreePlayMode.value"
				class="game-hud-pill abc-snake-pill"
				role="status"
			>
				{{
					formatText(copy.play.progressBadge, {
						collected: session.nextTargetIndex.value,
						total: session.sequenceLength.value,
					})
				}}
			</div>

			<div class="game-hud-pill abc-snake-pill" role="status">
				{{
					session.phase.value === 'start'
						? formatText(copy.play.bestScore, {score: session.highScore.value})
						: formatText(copy.play.scoreBadge, {score: session.score.value})
				}}
			</div>

			<TriggerGameOptions
				:aria-label="copy.settings.openOptionsAria"
				:border-color="ABC_SNAKE_PALETTE.accentBorder"
				:text-color="ABC_SNAKE_PALETTE.surfaceText"
				@activate="isOptionsModalOpen = true"
			/>
		</template>

		<div ref="stageReference" class="game-stage-surface abc-snake-stage">
			<ConfettiCanvas ref="confettiCanvasReference"/>

			<Teleport to="body">
				<Options v-if="isOptionsModalOpen" @closed="isOptionsModalOpen = false"/>
			</Teleport>

			<!-- Start / Resume Screen -->
			<GameStartScreen
				v-if="session.phase.value === 'start'"
				:can-resume="session.hasResumableGame.value"
				:start-text="copy.play.startAction"
				:resume-aria-text="copy.play.resumeAction"
				:accent-border-color="ABC_SNAKE_PALETTE.accentBorder"
				:accent-text-color="ABC_SNAKE_PALETTE.surfaceText"
				@start="beginAbcSnakeGame"
				@resume="resumeAbcSnakeGame"
			>
				<p class="game-prompt-line abc-snake-prompt">{{ startPrimaryTagline }}</p>
				<p class="game-prompt-line abc-snake-prompt">{{ startSecondaryTagline }}</p>
			</GameStartScreen>

			<!-- Active Meadow Playfield -->
			<template v-else-if="session.phase.value === 'playing'">
				<svg
					class="snake-playfield-svg"
					:viewBox="`0 0 ${stageDimensions.width} ${stageDimensions.height}`"
					aria-hidden="true"
				>
					<LetterBlock
						v-for="block in session.blocks.value"
						:key="block.id"
						:block="block"
						:is-active-target="session.isFreePlayMode.value || block.sequenceIndex === session.nextTargetIndex.value"
						:highlight-next-target="preferences.highlightNextTarget"
						:reduced-motion="settings.reducedMotion"
					/>

					<SnakeBody :snake="session.snake"/>
				</svg>

				<div class="pedal-cluster is-left">
					<ArrowPedal
						direction="left"
						:aria-label="copy.play.turnLeftAria"
						:is-pressed="isTurnLeftPressed"
						@press-start="beginLeftTurnPress"
						@press-end="endLeftTurnPress"
					/>
				</div>

				<div class="pedal-cluster is-right">
					<ArrowPedal
						direction="right"
						:aria-label="copy.play.turnRightAria"
						:is-pressed="isTurnRightPressed"
						@press-start="beginRightTurnPress"
						@press-end="endRightTurnPress"
					/>
				</div>
			</template>

			<!-- Sequence Complete Celebration -->
			<LevelComplete
				v-else
				:title="copy.play.sequenceCompleteTitle"
				:subtitle="copy.play.sequenceCompleteSubtitle"
				:player-greeting-template="copy.play.wellDonePlayer"
			/>
		</div>
	</GameHud>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.abc-snake-stage {
	align-items: center;
	justify-content: center;
	background: linear-gradient(180deg, var(--abc-snake-bg-top) 0%, var(--abc-snake-bg-bottom) 100%);
	touch-action: none;
}

.snake-playfield-svg {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	display: block;
	pointer-events: none;
}

.abc-snake-pill {
	border-color: var(--abc-snake-border);
	background: var(--abc-snake-card-overlay);
}

.abc-snake-prompt {
	text-shadow: var(--shadow-text-sm);
}
</style>
