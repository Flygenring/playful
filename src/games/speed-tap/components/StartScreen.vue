<script setup lang="ts">
import {useLocale} from '@/composables/useLocale'
import {STAR_TARGET_SCORE} from '../constants/round'

const emit = defineEmits<{
	start: []
}>()

const {messages, formatText} = useLocale()
</script>

<template>
	<div class="stage-panel">
		<p class="prompt-line">{{ messages.games.speedTapContent.taglinePrimary }}</p>
		<p class="prompt-line">{{ messages.games.speedTapContent.taglineSecondary }}</p>
		<p class="target-line">
			{{
				formatText(messages.games.speedTapContent.defaultTargetLine, {
					target: STAR_TARGET_SCORE,
				})
			}}
		</p>
		<button type="button" class="start-action" @click="emit('start')">
			{{ messages.games.speedTapContent.startAction }}
		</button>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.stage-panel {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.35rem;
	width: 100%;
	max-width: 24rem;
	text-align: center;
}

.prompt-line,
.target-line {
	margin: 0;
	font-size: 1.3rem;
	font-weight: 700;
	line-height: 1.35;
}

.target-line {
	padding: 0.5rem 1rem;
	border-radius: 999px;
	background: rgba(15, 23, 42, 0.2);
	font-size: 1.05rem;
}

.start-action {
	padding: 0.95rem 2.75rem;
	border: 4px solid var(--speed-tap-border);
	border-bottom-width: 8px;
	border-radius: 999px;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	font-size: 1.25rem;
	font-weight: 900;
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 10px 22px rgba(15, 23, 42, 0.2);
	transition: transform 110ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.start-action:active {
	transform: scale(0.94) translateY(3px);
}
</style>
