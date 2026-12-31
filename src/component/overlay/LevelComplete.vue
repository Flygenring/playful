<script setup lang="ts">
import {computed} from 'vue'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {OVERLAY_PALETTE} from '@/constant/color/palette'
import {buildCssVariables} from '@/engine/styleVariables'

const plaquePaletteVariables = buildCssVariables('plaque', {
	inset: OVERLAY_PALETTE.plaqueInsetHighlight,
	title: OVERLAY_PALETTE.plaqueTitleSuccess,
	countdownFill: OVERLAY_PALETTE.countdownFill,
	countdownBorder: OVERLAY_PALETTE.countdownBorder,
	countdownText: OVERLAY_PALETTE.countdownText,
})

const props = withDefaults(
	defineProps<{
		title: string
		subtitle?: string
		playerGreetingTemplate?: string
		textShadowColor?: string
		countdownSeconds?: number
	}>(),
	{
		subtitle: undefined,
		playerGreetingTemplate: undefined,
		textShadowColor: OVERLAY_PALETTE.defaultTextShadow,
		countdownSeconds: undefined,
	},
)

const {formatText} = useLocale()
const {settings} = useParentalSession()

const hasPlaqueSign = computed(() => props.countdownSeconds !== undefined)

const formattedGreeting = computed<string | null>(() => {
	if(!settings.playerName || !props.playerGreetingTemplate) {
		return null
	}
	return formatText(props.playerGreetingTemplate, {name: settings.playerName})
})

const shadowStyle = computed(() =>
	hasPlaqueSign.value ? undefined : {textShadow: `0 2px 0 ${props.textShadowColor}`},
)

const titleShadowStyle = computed(() =>
	hasPlaqueSign.value ? undefined : {textShadow: `0 4px 0 ${props.textShadowColor}`},
)
</script>

<template>
	<div
		class="center-panel celebration-panel"
		:class="{'is-plaque': hasPlaqueSign}"
		:style="plaquePaletteVariables"
		role="status"
	>
		<p v-if="formattedGreeting" class="player-shoutout" :style="shadowStyle">
			{{ formattedGreeting }}
		</p>
		<h2 class="level-complete-title" :style="titleShadowStyle">
			{{ title }}
		</h2>
		<p v-if="subtitle" class="prompt-line" :style="shadowStyle">
			{{ subtitle }}
		</p>
		<div v-if="countdownSeconds !== undefined" :key="countdownSeconds" class="countdown-badge">
			{{ countdownSeconds }}
		</div>
		<slot/>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.center-panel {
	position: relative;
	z-index: 6;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1.25rem;
	padding: 1.5rem;
	max-width: 26rem;
	text-align: center;
}

.center-panel.is-plaque {
	max-width: 28rem;
	padding: 1.65rem 2rem;
	border: 5px solid var(--color-accent-primary-dark);
	border-bottom-width: 10px;
	border-radius: 2rem;
	background: var(--color-surface-primary);
	color: var(--color-text-primary);
	box-shadow: var(--shadow-card-lg),
	inset 0 4px 0 var(--plaque-inset);
}

.center-panel.is-plaque .player-shoutout {
	color: var(--color-accent-primary);
}

.center-panel.is-plaque .level-complete-title {
	color: var(--plaque-title);
}

.center-panel.is-plaque .prompt-line {
	color: var(--color-text-secondary);
	font-size: 1.15rem;
}

.countdown-badge {
	width: 4.25rem;
	height: 4.25rem;
	border: 4px solid var(--plaque-countdown-border);
	border-bottom-width: 7px;
	border-radius: 50%;
	background: var(--plaque-countdown-fill);
	color: var(--plaque-countdown-text);
	font-size: 2rem;
	font-weight: 900;
	line-height: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	font-variant-numeric: tabular-nums;
	box-shadow: var(--shadow-card-sm);
	animation: countdown-tick 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes countdown-tick {
	0% {
		transform: scale(0.75);
	}
	100% {
		transform: scale(1);
	}
}

@media (prefers-reduced-motion: reduce) {
	.countdown-badge {
		animation: none;
	}
}

.player-shoutout {
	margin: 0;
	font-size: 1.35rem;
	font-weight: 800;
}

.level-complete-title {
	margin: 0;
	font-size: clamp(2rem, 5vw, 2.75rem);
	font-weight: 900;
}

.prompt-line {
	margin: 0;
	font-size: 1.3rem;
	font-weight: 700;
	line-height: 1.35;
}
</style>
