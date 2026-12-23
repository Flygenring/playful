<script setup lang="ts">
import {computed} from 'vue'
import {useLocale} from '@/composable/useLocale.ts'
import {useParentalSession} from '@/composable/useParentalSession.ts'

const props = withDefaults(
	defineProps<{
		title: string
		subtitle?: string
		playerGreetingTemplate?: string
		textShadowColor?: string
	}>(),
	{
		subtitle: undefined,
		playerGreetingTemplate: undefined,
		textShadowColor: 'rgba(15, 23, 42, 0.35)',
	},
)

const {formatText} = useLocale()
const {settings} = useParentalSession()

const formattedGreeting = computed<string | null>(() => {
	if(!settings.playerName || !props.playerGreetingTemplate) {
		return null
	}
	return formatText(props.playerGreetingTemplate, {name: settings.playerName})
})

const shadowStyle = computed(() => ({
	textShadow: `0 2px 0 ${props.textShadowColor}`,
}))

const titleShadowStyle = computed(() => ({
	textShadow: `0 4px 0 ${props.textShadowColor}`,
}))
</script>

<template>
	<div class="center-panel celebration-panel" role="status">
		<p v-if="formattedGreeting" class="player-shoutout" :style="shadowStyle">
			{{ formattedGreeting }}
		</p>
		<h2 class="level-complete-title" :style="titleShadowStyle">
			{{ title }}
		</h2>
		<p v-if="subtitle" class="prompt-line" :style="shadowStyle">
			{{ subtitle }}
		</p>
		<slot/>
	</div>
</template>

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
