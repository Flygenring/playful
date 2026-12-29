<script setup lang="ts">
import PlayTriangle from '@/component/svg/PlayTriangle.vue'
import {OVERLAY_PALETTE} from '@/constant/color/palette'
import {buildCssVariables} from '@/engine/styleVariables'

const resumeOrbVariables = buildCssVariables('resume-orb', {
	border: OVERLAY_PALETTE.resumeOrbBorder,
	highlight: OVERLAY_PALETTE.resumeOrbHighlight,
	mid: OVERLAY_PALETTE.resumeOrbMid,
	deep: OVERLAY_PALETTE.resumeOrbDeep,
})

withDefaults(
	defineProps<{
		canResume?: boolean
		startText: string
		resumeAriaText: string
		accentBorderColor?: string
		accentTextColor?: string
		size?: 'standard' | 'large'
	}>(),
	{
		canResume: false,
		accentBorderColor: 'var(--color-accent-primary-dark)',
		accentTextColor: 'var(--color-accent-primary-dark)',
		size: 'standard',
	},
)

const emit = defineEmits<{
	start: []
	resume: []
}>()
</script>

<template>
	<div class="stage-panel" :class="`is-${size}`" :style="resumeOrbVariables">
		<button
			v-if="canResume"
			type="button"
			class="resume-orb"
			:aria-label="resumeAriaText"
			@click="emit('resume')"
		>
			<span class="resume-play-slot">
				<PlayTriangle/>
			</span>
		</button>

		<template v-else>
			<slot/>
			<button
				type="button"
				class="start-action tactile-press"
				:style="{
					borderColor: accentBorderColor,
					color: accentTextColor,
				}"
				@click="emit('start')"
			>
				{{ startText }}
			</button>
		</template>
	</div>

	<div v-if="!canResume && $slots.footer" class="stage-footer">
		<slot name="footer"/>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.stage-panel {
	position: relative;
	z-index: 6;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.3rem;
	padding: 1.5rem;
	width: 100%;
	max-width: 26rem;
	text-align: center;
}

.stage-footer {
	position: absolute;
	left: 50%;
	bottom: max(1.25rem, env(safe-area-inset-bottom, 1.25rem));
	transform: translateX(-50%);
	z-index: 6;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.45rem;
	padding: 0 1.25rem;
	width: 100%;
	max-width: 36rem;
	text-align: center;
	pointer-events: none;
}

.start-action {
	padding: 0.95rem 2.75rem;
	border: 4px solid var(--color-accent-primary-dark);
	border-bottom-width: 8px;
	border-radius: 999px;
	background: var(--color-surface-primary);
	color: var(--color-accent-primary-dark);
	font-size: 1.25rem;
	font-weight: 900;
	box-shadow: var(--shadow-card-md);
}

.stage-panel.is-large .start-action {
	padding: 1.25rem 3.75rem;
	border-width: 5px;
	border-bottom-width: 10px;
	font-size: clamp(1.55rem, 3.4vw, 1.95rem);
	box-shadow: 0 14px 28px rgba(15, 23, 42, 0.26);
}

.resume-orb {
	position: relative;
	width: 13.5rem;
	height: 13.5rem;
	padding: 0;
	border: 6px solid var(--resume-orb-border);
	border-bottom-width: 12px;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 24%, var(--resume-orb-highlight) 0%, var(--resume-orb-mid) 36%, var(--resume-orb-deep) 100%);
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 16px 32px rgba(15, 23, 42, 0.28),
	inset 0 8px 14px rgba(255, 255, 255, 0.65);
	transition: transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.resume-orb::after {
	content: '';
	position: absolute;
	top: 1.15rem;
	left: 2.6rem;
	width: 4.5rem;
	height: 2rem;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.45);
	transform: rotate(-24deg);
	pointer-events: none;
}

.resume-orb:active {
	transform: scale(0.93) translateY(4px);
}

.resume-play-slot {
	width: 6.25rem;
	height: 6.25rem;
	display: inline-flex;
}
</style>
