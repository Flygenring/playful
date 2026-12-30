<script setup lang="ts">
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {useSpeedTapLocale} from '../locale'
import type {MilestoneRank} from '../types'

defineProps<{
	score: number
	isSuperFastPace: boolean
	isNewRecord: boolean
	showRanks: boolean
	rank: MilestoneRank
	roundDurationSeconds: number
}>()

const emit = defineEmits<{
	playAgain: []
}>()

const {copy, formatText} = useSpeedTapLocale()
const {settings} = useParentalSession()
</script>

<template>
	<div class="stage-panel">
		<p v-if="settings.playerName" class="player-shoutout">
			{{ formatText(copy.play.wellDonePlayer, {name: settings.playerName}) }}
		</p>

		<div v-if="isSuperFastPace" class="status-pill is-super-fast">
			{{ copy.play.superFastBadge }}
		</div>
		<div v-else-if="isNewRecord" class="status-pill">
			{{ copy.play.newRecordBadge }}
		</div>

		<div class="final-score">{{ score }}</div>

		<div v-if="showRanks && !isSuperFastPace" class="rank-banner">
			<div class="rank-heading">{{ rank.title }}</div>
			<div class="rank-detail">{{ rank.detail }}</div>
		</div>

		<button type="button" class="replay-action tactile-press" @click="emit('playAgain')">
			{{ copy.play.tryAgainAction }}
		</button>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.stage-panel {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1rem;
	width: 100%;
	max-width: 26rem;
}

.player-shoutout {
	margin: 0;
	font-size: 1.35rem;
	font-weight: 800;
	text-align: center;
	text-shadow: var(--shadow-text-sm);
}

.status-pill {
	padding: 0.45rem 1.15rem;
	border-radius: 999px;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	font-weight: 700;
	text-transform: uppercase;
}

.status-pill.is-super-fast {
	background: var(--speed-tap-badge-surface);
	color: var(--speed-tap-badge-text);
}

.final-score {
	font-size: clamp(4.25rem, 11vw, 5.5rem);
	font-weight: 900;
	line-height: 1;
	text-shadow: var(--shadow-text-md);
}

.rank-banner {
	width: 100%;
	padding: 0.85rem 1rem;
	border: 2px solid rgba(255, 255, 255, 0.35);
	border-radius: 1rem;
	background: rgba(255, 255, 255, 0.16);
	text-align: center;
}

.rank-heading {
	font-size: 1.05rem;
	font-weight: 900;
	margin-bottom: 0.2rem;
}

.rank-detail {
	font-size: 0.9rem;
	font-weight: 600;
	opacity: 0.92;
}

.replay-action {
	margin-top: 0.35rem;
	padding: 0.9rem 2.5rem;
	border: 4px solid var(--speed-tap-border);
	border-bottom-width: 8px;
	border-radius: 999px;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	font-size: 1.15rem;
	font-weight: 900;
	box-shadow: var(--shadow-card-md);
}
</style>
