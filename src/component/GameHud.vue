<script setup lang="ts">
import {computed, onMounted} from 'vue'
import {useRouter} from 'vue-router'
import CooldownOverlay from '@/component/CooldownOverlay.vue'
import SettingsGear from '@/component/SettingsGear.vue'
import {useGameLoop} from '@/composable/useGameLoop'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {useSoundEffects} from '@/composable/useSoundEffects'
import {GAME_HUD_PALETTE} from '@/constant/colorTheme'
import {findRegisteredGame} from '@/game/registry'
import {ROUTE_NAMES} from '@/router/routes'

const props = defineProps<{
	gameId: string
}>()

const router = useRouter()
const {messages, formatText, resolveGameTitle} = useLocale()
const {
	remainingPlaySeconds,
	hasTimeLimit,
	isCooldownActive,
	isCautionZone,
	isWarningZone,
	advanceActivePlaytime,
	refreshCooldownClock,
	formatDurationSeconds,
} = useParentalSession()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const activeGame = computed(() => findRegisteredGame(props.gameId))

const activeGameTitle = computed<string>(() => resolveGameTitle(activeGame.value?.id ?? props.gameId))

const {startLoop} = useGameLoop({
	isExternallyPaused: isCooldownActive,
	onFrame: (deltaSeconds) => {
		advanceActivePlaytime(deltaSeconds)
	},
})

const timerUrgencyState = computed<'calm' | 'caution' | 'urgent'>(() => {
	if(isWarningZone.value) {
		return 'urgent'
	}
	if(isCautionZone.value) {
		return 'caution'
	}
	return 'calm'
})

const formattedPlaytimeDisplay = computed<string>(() => {
	if(!hasTimeLimit.value) {
		return '∞'
	}
	if(isWarningZone.value) {
		return `${Math.max(0, Math.ceil(remainingPlaySeconds.value))}s`
	}
	return formatDurationSeconds(remainingPlaySeconds.value)
})

const timerAccessibleLabel = computed<string>(() => {
	if(!hasTimeLimit.value) {
		return messages.value.parental.settings.sessionLimit.unlimitedOption
	}
	return formatText(messages.value.parental.session.play.remaining, {
		formatted: formattedPlaytimeDisplay.value,
	})
})

const hudStyleVariables = {
	'--hud-exit-fill': GAME_HUD_PALETTE.exitFill,
	'--hud-exit-highlight': GAME_HUD_PALETTE.exitHighlight,
	'--hud-exit-border': GAME_HUD_PALETTE.exitBorder,
	'--hud-title-fill': GAME_HUD_PALETTE.titleFill,
	'--hud-title-highlight': GAME_HUD_PALETTE.titleHighlight,
	'--hud-title-border': GAME_HUD_PALETTE.titleBorder,
	'--hud-timer-calm-fill': GAME_HUD_PALETTE.timerCalmFill,
	'--hud-timer-calm-border': GAME_HUD_PALETTE.timerCalmBorder,
	'--hud-timer-calm-text': GAME_HUD_PALETTE.timerCalmText,
	'--hud-timer-caution-fill': GAME_HUD_PALETTE.timerCautionFill,
	'--hud-timer-caution-border': GAME_HUD_PALETTE.timerCautionBorder,
	'--hud-timer-caution-text': GAME_HUD_PALETTE.timerCautionText,
	'--hud-timer-urgent-fill': GAME_HUD_PALETTE.timerUrgentFill,
	'--hud-timer-urgent-border': GAME_HUD_PALETTE.timerUrgentBorder,
	'--hud-timer-urgent-text': GAME_HUD_PALETTE.timerUrgentText,
}

function returnToLobby(): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	void router.push({name: ROUTE_NAMES.home})
}

onMounted(() => {
	refreshCooldownClock()
	startLoop()
})
</script>

<template>
	<section class="game-stage" :style="hudStyleVariables">
		<header class="hud">
			<div class="hud-left">
				<button
					type="button"
					class="exit-trigger"
					:aria-label="messages.views.game.aria.exit"
					@click="returnToLobby"
				>
					<svg class="crooked-arrow-svg" viewBox="0 0 156 112" aria-hidden="true">
						<path
							d="M 16 54 L 66 16 Q 74 12 72 24 L 68 38 C 96 24 122 36 140 62 C 148 74 134 88 122 76 C 106 58 86 58 64 68 L 68 84 Q 70 96 60 90 L 16 62 Q 10 58 16 54 Z"
							fill="rgba(15, 23, 42, 0.3)"
						/>
						<path
							d="M 14 48 L 64 10 Q 72 6 70 18 L 66 32 C 94 18 120 30 138 56 C 146 68 132 82 120 70 C 104 52 84 52 62 62 L 66 78 Q 68 90 58 84 L 14 56 Q 8 52 14 48 Z"
							:fill="GAME_HUD_PALETTE.exitFill"
							:stroke="GAME_HUD_PALETTE.exitBorder"
							stroke-width="7"
							stroke-linejoin="round"
							stroke-linecap="round"
						/>
						<path
							d="M 28 46 L 58 23 M 74 37 C 96 28 114 36 128 54"
							fill="none"
							:stroke="GAME_HUD_PALETTE.exitHighlight"
							stroke-width="5.5"
							stroke-linecap="round"
						/>
					</svg>
				</button>
			</div>

			<div class="hud-center">
				<div class="title-plaque">
					<span class="game-title">{{ activeGameTitle }}</span>
				</div>

				<div class="hud-controls">
					<slot name="controls"/>
				</div>
			</div>

			<div class="hud-right">
				<div
					class="playtime-badge"
					:class="`is-${timerUrgencyState}`"
					role="status"
					:aria-label="timerAccessibleLabel"
				>
					<span class="playtime-value">{{ formattedPlaytimeDisplay }}</span>
				</div>
				<SettingsGear/>
			</div>
		</header>

		<div class="canvas-container">
			<slot/>
		</div>

		<CooldownOverlay v-if="isCooldownActive"/>
	</section>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.game-stage {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
}

.hud {
	position: absolute;
	top: max(0.75rem, env(safe-area-inset-top, 0.75rem));
	left: max(1rem, env(safe-area-inset-left, 1rem));
	right: max(1rem, env(safe-area-inset-right, 1rem));
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	z-index: 10;
	pointer-events: none;
}

.hud-left,
.hud-right {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: clamp(0.6rem, 1.5vw, 1rem);
}

.hud-center {
	flex: 1;
	min-width: 0;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	align-items: center;
	gap: clamp(0.6rem, 1.5vw, 1rem);
}

.title-plaque {
	justify-self: center;
}

.hud-controls {
	justify-self: center;
	display: flex;
	align-items: center;
	gap: 0.65rem;
	pointer-events: auto;
}

.exit-trigger {
	pointer-events: auto;
	display: flex;
	align-items: center;
	justify-content: center;
	width: clamp(6.5rem, 14vw, 8.75rem);
	height: clamp(4.75rem, 10.5vh, 6.25rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: manipulation;
	transition: transform 150ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.exit-trigger:hover {
	transform: scale(1.06) rotate(-3deg);
}

.exit-trigger:active {
	transform: scale(0.9) rotate(-6deg) translateY(3px);
}

.crooked-arrow-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}

.title-plaque {
	padding: 0.65rem 2rem;
	border: 4.5px solid var(--hud-title-border);
	border-bottom-width: 9px;
	border-radius: 2.25rem / 1.65rem;
	background: radial-gradient(circle at 50% 22%, var(--hud-title-highlight) 0%, var(--hud-title-fill) 78%);
	box-shadow: 0 10px 20px rgba(15, 23, 42, 0.24),
	inset 0 4px 8px rgba(255, 255, 255, 0.45);
	transform: scale(1.04);
}

.game-title {
	display: block;
	color: #ffffff;
	font-size: clamp(1.35rem, 2.8vw, 1.85rem);
	font-weight: 700;
	-webkit-text-stroke: 4px var(--hud-title-border);
	paint-order: stroke fill;
	text-shadow: 0 3px 0 var(--hud-title-border);
}

.playtime-badge {
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: 5.75rem;
	padding: 0.6rem 1.25rem;
	border: 4px solid var(--hud-timer-calm-border);
	border-bottom-width: 8px;
	border-radius: 1.4rem;
	background: var(--hud-timer-calm-fill);
	color: var(--hud-timer-calm-text);
	font-variant-numeric: tabular-nums;
	box-shadow: 0 8px 16px rgba(15, 23, 42, 0.18);
	transition: background-color 260ms ease,
	border-color 260ms ease,
	color 260ms ease,
	transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.playtime-badge.is-caution {
	background: var(--hud-timer-caution-fill);
	border-color: var(--hud-timer-caution-border);
	color: var(--hud-timer-caution-text);
}

.playtime-badge.is-urgent {
	background: var(--hud-timer-urgent-fill);
	border-color: var(--hud-timer-urgent-border);
	color: var(--hud-timer-urgent-text);
	transform: scale(1.14);
	animation: urgent-pulse 1.1s ease-in-out infinite;
}

.playtime-value {
	font-size: clamp(1.2rem, 2.4vw, 1.55rem);
	font-weight: 900;
	line-height: 1;
}

.playtime-badge.is-urgent .playtime-value {
	font-size: clamp(1.35rem, 2.7vw, 1.75rem);
}

@keyframes urgent-pulse {
	0%,
	100% {
		transform: scale(1.14);
	}
	50% {
		transform: scale(1.22);
	}
}

@media (prefers-reduced-motion: reduce) {
	.playtime-badge.is-urgent {
		animation: none;
	}
}

.canvas-container {
	flex: 1;
	width: 100%;
	height: 100%;
	display: grid;
	place-items: center;
}

@media (orientation: portrait), (max-width: 720px) {
	.hud {
		align-items: flex-start;
		gap: 0.45rem;
	}

	.hud-center {
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: 0.5rem;
	}

	.exit-trigger {
		width: clamp(4.5rem, 15vw, 6.25rem);
		height: clamp(3.35rem, 8vh, 4.75rem);
	}

	.title-plaque {
		padding: 0.45rem 1.25rem;
		transform: none;
	}

	.playtime-badge {
		min-width: 4.5rem;
		padding: 0.45rem 0.85rem;
	}
}
</style>
