<script setup lang="ts">
import {onMounted} from 'vue'
import {useRouter} from 'vue-router'
import CooldownOverlay from '@/components/CooldownOverlay.vue'
import {useGameLoop} from '@/composables/useGameLoop'
import {useLocale} from '@/composables/useLocale'
import {useParentalSession} from '@/composables/useParentalSession'
import {useSoundEffects} from '@/composables/useSoundEffects'
import {ROUTE_NAMES} from '@/router/routes'

defineProps<{
	gameId: string
}>()

const router = useRouter()
const {messages, formatText} = useLocale()
const {
	remainingPlaySeconds,
	isCooldownActive,
	isWarningZone,
	advanceActivePlaytime,
	refreshCooldownClock,
	formatDurationSeconds,
} = useParentalSession()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const {startLoop} = useGameLoop({
	isExternallyPaused: isCooldownActive,
	onFrame: (deltaSeconds) => {
		advanceActivePlaytime(deltaSeconds)
	},
})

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
	<section class="game-stage">
		<header class="hud">
			<button
				type="button"
				class="exit-trigger"
				:aria-label="messages.views.game.aria.exit"
				@click="returnToLobby"
			>
				← {{ messages.views.game.exit }}
			</button>

			<span class="game-title">{{ gameId }}</span>

			<span v-if="isWarningZone" class="warning-pill" role="status">
				{{
					formatText(messages.parental.session.play.remaining, {
						formatted: formatDurationSeconds(remainingPlaySeconds),
					})
				}}
			</span>
		</header>

		<div class="canvas-container">
			<p>{{ gameId }}</p>
		</div>

		<CooldownOverlay v-if="isCooldownActive"/>
	</section>
</template>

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
	top: max(1rem, env(safe-area-inset-top, 1rem));
	left: max(1rem, env(safe-area-inset-left, 1rem));
	right: max(1rem, env(safe-area-inset-right, 1rem));
	display: flex;
	align-items: center;
	gap: 1rem;
	z-index: 10;
	pointer-events: none;
}

.exit-trigger {
	pointer-events: auto;
	min-height: 2.75rem;
	padding: 0.5rem 1rem;
	background: rgba(15, 23, 42, 0.8);
	color: #f8fafc;
	border: 1px solid #475569;
	border-radius: 0.75rem;
	font-size: 0.95rem;
	font-weight: 600;
	cursor: pointer;
}

.warning-pill {
	margin-left: auto;
	padding: 0.4rem 0.9rem;
	border-radius: 999px;
	background: #fef3c7;
	color: #92400e;
	border: 1.5px solid #f59e0b;
	font-size: 0.9rem;
	font-weight: 700;
}

.canvas-container {
	flex: 1;
	width: 100%;
	height: 100%;
	display: grid;
	place-items: center;
}
</style>
