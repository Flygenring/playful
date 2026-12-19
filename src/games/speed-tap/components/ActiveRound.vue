<script setup lang="ts">
import {ref} from 'vue'
import {useLocale} from '@/composables/useLocale'
import ProgressRing from './ProgressRing.vue'
import RhythmSparkline from './RhythmSparkline.vue'
import TapTarget from './TapTarget.vue'

defineProps<{
	formattedClock: string
	score: number
	progress: number
	isUnlimited: boolean
	showProgressRing: boolean
	showRhythmGraph: boolean
	allowScreenWideTap: boolean
	activePointerCount: number
	tapBuckets: ReadonlyArray<number>
	roundDurationSeconds: number
}>()

const emit = defineEmits<{
	targetPressStart: [event: PointerEvent]
	targetPressEnd: [event: PointerEvent]
	finishRound: []
}>()

const {messages} = useLocale()
const tapTargetReference = ref<InstanceType<typeof TapTarget> | null>(null)

function getTargetCenter(): {x: number; y: number} | null {
	return tapTargetReference.value?.getCenterCoordinates() ?? null
}

function isTargetElement(target: EventTarget | null): boolean {
	return tapTargetReference.value?.containsEventTarget(target) ?? false
}

defineExpose({
	getTargetCenter,
	isTargetElement,
})
</script>

<template>
	<div class="stage-panel">
		<div class="round-clock">{{ formattedClock }}</div>
		<div class="round-score">{{ score }}</div>

		<div class="target-arena">
			<ProgressRing v-if="showProgressRing && !isUnlimited" :progress="progress"/>
			<TapTarget
				ref="tapTargetReference"
				:is-pressed="activePointerCount > 0"
				:prompt-text="messages.games.speedTapContent.tapAction"
				@press-start="emit('targetPressStart', $event)"
				@press-end="emit('targetPressEnd', $event)"
			/>
		</div>

		<RhythmSparkline
			v-if="isUnlimited && showRhythmGraph"
			:buckets="tapBuckets"
			:is-live="true"
			:playtime-seconds="roundDurationSeconds"
			:total-score="score"
		/>

		<button
			v-if="isUnlimited"
			type="button"
			class="finish-action"
			@click="emit('finishRound')"
			@pointerdown.stop
		>
			{{ messages.games.speedTapContent.finishRound }}
		</button>

		<p v-if="allowScreenWideTap" class="wide-tap-hint">
			{{ messages.games.speedTapContent.screenWideHint }}
		</p>
	</div>
</template>

<style scoped>
.stage-panel {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.15rem;
	width: 100%;
	max-width: 26rem;
}

.round-clock {
	font-size: clamp(3.75rem, 9vw, 4.75rem);
	font-weight: 900;
	line-height: 1;
	font-variant-numeric: tabular-nums;
	text-shadow: 0 4px 0 rgba(15, 23, 42, 0.22);
}

.round-score {
	font-size: clamp(2.25rem, 6vw, 2.85rem);
	font-weight: 800;
	line-height: 1;
	opacity: 0.94;
}

.target-arena {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 15rem;
	height: 15rem;
}

@media (min-width: 480px) {
	.target-arena {
		width: 17.25rem;
		height: 17.25rem;
	}
}

.finish-action {
	padding: 0.65rem 1.5rem;
	border: 2px solid rgba(255, 255, 255, 0.55);
	border-radius: 999px;
	background: rgba(15, 23, 42, 0.25);
	color: #ffffff;
	font-size: 0.95rem;
	font-weight: 800;
	cursor: pointer;
	touch-action: manipulation;
}

.wide-tap-hint {
	margin: 0;
	font-size: 0.85rem;
	font-weight: 700;
	opacity: 0.85;
}
</style>
