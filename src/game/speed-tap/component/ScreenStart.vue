<script setup lang="ts">
import GameStartScreen from '@/component/GameStartScreen.vue'
import {SPEED_TAP_PALETTE} from '@/game/speed-tap/constant/palette'
import {STAR_TARGET_SCORE} from '@/game/speed-tap/constant/round'
import {useSpeedTapLocale} from '../locale'

defineProps<{
	canResume?: boolean
}>()

const emit = defineEmits<{
	start: []
	resume: []
}>()

const {copy, formatText} = useSpeedTapLocale()
</script>

<template>
	<GameStartScreen
		:can-resume="canResume"
		:start-text="copy.play.startAction"
		:resume-aria-text="copy.play.resumeAction"
		:accent-border-color="SPEED_TAP_PALETTE.accentBorder"
		:accent-text-color="SPEED_TAP_PALETTE.targetText"
		@start="emit('start')"
		@resume="emit('resume')"
	>
		<p class="prompt-line">{{ copy.play.taglinePrimary }}</p>
		<p class="prompt-line">{{ copy.play.taglineSecondary }}</p>
		<p class="target-line">
			{{
				formatText(copy.play.defaultTargetLine, {
					target: STAR_TARGET_SCORE,
				})
			}}
		</p>
	</GameStartScreen>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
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
</style>
