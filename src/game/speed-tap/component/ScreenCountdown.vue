<script setup lang="ts">
import {useSpeedTapLocale} from '../locale'

defineProps<{
	countdownValue: number
}>()

const {copy} = useSpeedTapLocale()
</script>

<template>
	<div class="stage-panel">
		<p class="ready-prompt">{{ copy.play.countdownPrompt }}</p>
		<div :key="countdownValue" class="countdown-digit">
			{{ countdownValue }}
		</div>
	</div>
</template>

<style scoped>
.stage-panel {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.5rem;
	text-align: center;
}

.ready-prompt {
	margin: 0;
	font-size: 1.35rem;
	font-weight: 700;
}

.countdown-digit {
	font-size: 7rem;
	font-weight: 900;
	line-height: 1;
	text-shadow: var(--shadow-text-lg);
	animation: digit-pop 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes digit-pop {
	0% {
		transform: scale(0.5);
		opacity: 0;
	}
	100% {
		transform: scale(1);
		opacity: 1;
	}
}
</style>
