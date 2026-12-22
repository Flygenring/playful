<script setup lang="ts">
withDefaults(
	defineProps<{
		canResume?: boolean
		startText: string
		resumeAriaText: string
		accentBorderColor?: string
		accentTextColor?: string
	}>(),
	{
		canResume: false,
		accentBorderColor: '#0369a1',
		accentTextColor: '#0369a1',
	},
)

const emit = defineEmits<{
	start: []
	resume: []
}>()
</script>

<template>
	<div class="stage-panel">
		<button
			v-if="canResume"
			type="button"
			class="resume-orb"
			:aria-label="resumeAriaText"
			@click="emit('resume')"
		>
			<svg viewBox="0 0 100 100" class="resume-play-svg" aria-hidden="true">
				<polygon
					points="38,24 78,50 38,76"
					fill="#ffffff"
					stroke="#0f766e"
					stroke-width="6"
					stroke-linejoin="round"
				/>
			</svg>
		</button>

		<template v-else>
			<slot/>
			<button
				type="button"
				class="start-action"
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
</template>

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

.start-action {
	padding: 0.95rem 2.75rem;
	border: 4px solid #0369a1;
	border-bottom-width: 8px;
	border-radius: 999px;
	background: #ffffff;
	color: #0369a1;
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

.resume-orb {
	position: relative;
	width: 13.5rem;
	height: 13.5rem;
	padding: 0;
	border: 6px solid #115e59;
	border-bottom-width: 12px;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 24%, #99f6e4 0%, #2dd4bf 36%, #0d9488 100%);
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

.resume-play-svg {
	width: 6.25rem;
	height: 6.25rem;
	overflow: visible;
	filter: drop-shadow(0 4px 0 rgba(15, 23, 42, 0.24));
}
</style>
