<script setup lang="ts">
import {computed, ref} from 'vue'
import ConfettiCanvas from '@/component/ConfettiCanvas.vue'
import GameHud from '@/component/GameHud.vue'
import GameStartScreen from '@/component/GameStartScreen.vue'
import LevelComplete from '@/component/overlay/LevelComplete.vue'
import TriggerGameOptions from '@/component/TriggerGameOptions.vue'
import {useActivePointers} from '@/composable/input/useActivePointers'
import {useStageBounds} from '@/composable/input/useStageBounds'
import {useStageScale} from '@/composable/input/useStageScale'
import {buildCssVariables} from '@/engine/styleVariables'
import type {GameStageProps} from '@/type/game'
import Balloon from './component/Balloon.vue'
import Bubble from './component/Bubble.vue'
import Options from './component/Options.vue'
import {usePopItSession} from './composable/usePopItSession'
import {usePopItSettings} from './composable/usePopItSettings'
import {POP_IT_PALETTE} from './constant/palette'
import {usePopItLocale} from './locale'

const paletteVariables = computed(() =>
	buildCssVariables('pop-it', {
		bgTop: POP_IT_PALETTE.backdropTop,
		bgBottom: POP_IT_PALETTE.backdropBottom,
		border: POP_IT_PALETTE.accentBorder,
		cardOverlay: POP_IT_PALETTE.cardOverlay,
	}),
)

defineProps<GameStageProps>()

const {copy, formatText} = usePopItLocale()
const {preferences} = usePopItSettings()

const isOptionsModalOpen = ref(false)
const stageReference = ref<HTMLElement | null>(null)
const confettiCanvasReference = ref<InstanceType<typeof ConfettiCanvas> | null>(null)
const activeDragPointers = useActivePointers(Array.of(isOptionsModalOpen))

const {
	dimensions: rawStageDimensions,
	syncStageBounds,
	toLocalCoordinates,
	toClientCoordinates,
} = useStageBounds(stageReference)

const {
	scaleFactor,
	scaledDimensions: stageDimensions,
	toVirtualCoordinates,
	toLocalStageCoordinates,
} = useStageScale(rawStageDimensions)

const playfieldScaleStyle = computed(() =>
	scaleFactor.value === 1
		? undefined
		: {
			width: `${stageDimensions.value.width}px`,
			height: `${stageDimensions.value.height}px`,
			transform: `scale(${scaleFactor.value})`,
		},
)

const session = usePopItSession(stageDimensions, {
	onPopConfetti(x, y, particleCount) {
		if(!preferences.showConfetti) {
			return
		}
		const clientCoordinates = toClientCoordinates(toLocalStageCoordinates({x, y}))
		confettiCanvasReference.value?.burstAt(clientCoordinates.x, clientCoordinates.y, particleCount)
	},
})

function popTargetAtPointer(event: PointerEvent): void {
	if(session.phase.value !== 'playing') {
		return
	}
	activeDragPointers.track(event.pointerId)
	const virtualPoint = toVirtualCoordinates(toLocalCoordinates(event))
	session.popTargetAt(virtualPoint.x, virtualPoint.y)
}

function swipeTargetAtPointer(event: PointerEvent): void {
	if(session.phase.value !== 'playing' || !activeDragPointers.has(event.pointerId)) {
		return
	}
	const virtualPoint = toVirtualCoordinates(toLocalCoordinates(event))
	session.popTargetAlongSwipe(virtualPoint.x, virtualPoint.y)
}

function releaseDragPointer(event: PointerEvent): void {
	activeDragPointers.release(event.pointerId)
}

function beginPopItGame(): void {
	syncStageBounds()
	activeDragPointers.clear()
	session.startGame()
}

function resumePopItGame(): void {
	syncStageBounds()
	activeDragPointers.clear()
	session.resumeGame()
}
</script>

<template>
	<GameHud :game-id="gameId" :style="paletteVariables">
		<template #controls>
			<div v-if="session.phase.value !== 'start'" class="game-hud-pill pop-it-pill" role="status">
				{{ formatText(copy.play.levelBadge, {level: session.level.value}) }}
			</div>

			<div v-if="session.phase.value !== 'start'" class="game-hud-pill pop-it-pill" role="status">
				{{
					formatText(copy.play.progressBadge, {
						popped: session.poppedInLevel.value,
						target: session.levelQuota.value,
					})
				}}
			</div>

			<div class="game-hud-pill pop-it-pill" role="status">
				{{
					session.phase.value === 'start'
						? formatText(copy.play.bestScore, {score: session.highScore.value})
						: formatText(copy.play.scoreBadge, {score: session.score.value})
				}}
			</div>

			<TriggerGameOptions
				:aria-label="copy.settings.openOptionsAria"
				:border-color="POP_IT_PALETTE.accentBorder"
				:text-color="POP_IT_PALETTE.surfaceText"
				@activate="isOptionsModalOpen = true"
			/>
		</template>

		<div
			ref="stageReference"
			class="game-stage-surface pop-it-stage"
			@pointerdown="popTargetAtPointer"
			@pointermove="swipeTargetAtPointer"
			@pointerup="releaseDragPointer"
			@pointercancel="releaseDragPointer"
		>
			<ConfettiCanvas ref="confettiCanvasReference"/>

			<Teleport to="body">
				<Options v-if="isOptionsModalOpen" @closed="isOptionsModalOpen = false"/>
			</Teleport>

			<!-- Start Screen -->
			<GameStartScreen
				v-if="session.phase.value === 'start'"
				:can-resume="session.hasResumableGame.value"
				:start-text="copy.play.startAction"
				:resume-aria-text="copy.play.resumeAction"
				:accent-border-color="POP_IT_PALETTE.accentBorder"
				:accent-text-color="POP_IT_PALETTE.surfaceText"
				@start="beginPopItGame"
				@resume="resumePopItGame"
			>
				<p class="game-prompt-line pop-it-prompt">
					{{
						preferences.gameMode === 'bubbles'
							? copy.play.bubblesTaglinePrimary
							: copy.play.balloonsTaglinePrimary
					}}
				</p>
				<p class="game-prompt-line pop-it-prompt">
					{{
						preferences.gameMode === 'bubbles'
							? copy.play.bubblesTaglineSecondary
							: copy.play.balloonsTaglineSecondary
					}}
				</p>
			</GameStartScreen>

			<!-- Active Floating Entities -->
			<div
				v-else-if="session.phase.value === 'playing'"
				class="pop-it-playfield"
				:style="playfieldScaleStyle"
			>
				<Bubble
					v-for="bubble in session.bubbles.value"
					:key="`bubble-${bubble.id}`"
					:bubble="bubble"
				/>

				<Balloon
					v-for="balloon in session.balloons.value"
					:key="`balloon-${balloon.id}`"
					:balloon="balloon"
				/>
			</div>

			<!-- Level Complete Celebration -->
			<LevelComplete
				v-else
				:title="formatText(copy.play.levelCompleteTitle, {level: session.level.value})"
				:subtitle="copy.play.levelCompleteSubtitle"
				:player-greeting-template="copy.play.wellDonePlayer"
				text-shadow-color="rgba(20, 83, 45, 0.3)"
			/>
		</div>
	</GameHud>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.pop-it-stage {
	align-items: center;
	justify-content: center;
	background: linear-gradient(180deg, var(--pop-it-bg-top) 0%, var(--pop-it-bg-bottom) 100%);
	touch-action: none;
}

.pop-it-playfield {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	transform-origin: top left;
	pointer-events: none;
}

.pop-it-pill {
	border-color: var(--pop-it-border);
	background: var(--pop-it-card-overlay);
}

.pop-it-prompt {
	text-shadow: 0 2px 0 rgba(20, 83, 45, 0.28);
}
</style>
