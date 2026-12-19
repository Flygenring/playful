<script setup lang="ts">
import {useLocale} from '@/composables/useLocale'

defineProps<{
	countdownValue: number
}>()

const {messages} = useLocale()
</script>

<template>
	<div class="stage-panel">
		<p class="ready-prompt">{{ messages.games.speedTapContent.countdownPrompt }}</p>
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
	text-shadow: 0 6px 0 rgba(15, 23, 42, 0.25);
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
