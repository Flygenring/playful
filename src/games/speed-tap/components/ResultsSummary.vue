<script setup lang="ts">
import {useLocale} from '@/composables/useLocale'
import type {MilestoneRank} from '../types'
import RhythmSparkline from './RhythmSparkline.vue'

defineProps<{
	score: number
	isSuperFastPace: boolean
	isNewRecord: boolean
	showMilestoneRanks: boolean
	showRhythmGraph: boolean
	rank: MilestoneRank
	tapBuckets: ReadonlyArray<number>
	roundDurationSeconds: number
}>()

const emit = defineEmits<{
	playAgain: []
}>()

const {messages} = useLocale()
</script>

<template>
	<div class="stage-panel">
		<div v-if="isSuperFastPace" class="status-pill is-super-fast">
			{{ messages.games.speedTapContent.superFastBadge }}
		</div>
		<div v-else-if="isNewRecord" class="status-pill">
			{{ messages.games.speedTapContent.newRecordBadge }}
		</div>

		<div class="final-score">{{ score }}</div>

		<div v-if="showMilestoneRanks && !isSuperFastPace" class="rank-banner">
			<div class="rank-heading">{{ rank.title }}</div>
			<div class="rank-detail">{{ rank.detail }}</div>
		</div>

		<RhythmSparkline
			v-if="showRhythmGraph"
			:buckets="tapBuckets"
			:playtime-seconds="roundDurationSeconds"
			:total-score="score"
		/>
		<button type="button" class="replay-action" @click="emit('playAgain')">
			{{ messages.games.speedTapContent.tryAgainAction }}

		</button>
	</div>
</template>

+<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.stage-panel {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1rem;
	width: 100%;
	max-width: 26rem;
}

.status-pill {
	padding: 0.45rem 1.15rem;
	border-radius: 999px;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	font-size: 0.9rem;
	font-weight: 900;
	letter-spacing: 0.05em;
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
	text-shadow: 0 5px 0 rgba(15, 23, 42, 0.24);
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
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 10px 22px rgba(15, 23, 42, 0.2);
	transition: transform 110ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.replay-action:active {
	transform: scale(0.94) translateY(3px);
}
</style>
