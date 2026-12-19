<script setup lang="ts">
import {computed} from 'vue'
import {
	PROGRESS_RING_CENTER,
	PROGRESS_RING_RADIUS,
	PROGRESS_RING_VIEWBOX_SIZE,
} from '@/game/speed-tap/constant/round'

const props = defineProps<{
	progress: number
}>()

const circumference = 2 * Math.PI * PROGRESS_RING_RADIUS

const dashOffset = computed(() => {
	const clampedProgress = Math.max(0, Math.min(1, props.progress))
	return circumference * (1 - clampedProgress)
})
</script>

<template>
	<svg
		aria-hidden="true"
		class="progress-ring"
		:viewBox="`0 0 ${PROGRESS_RING_VIEWBOX_SIZE} ${PROGRESS_RING_VIEWBOX_SIZE}`"
	>
		<circle
			:cx="PROGRESS_RING_CENTER"
			:cy="PROGRESS_RING_CENTER"
			:r="PROGRESS_RING_RADIUS"
			class="ring-track"
		/>
		<circle
			:cx="PROGRESS_RING_CENTER"
			:cy="PROGRESS_RING_CENTER"
			:r="PROGRESS_RING_RADIUS"
			:stroke-dasharray="circumference"
			:stroke-dashoffset="dashOffset"
			class="ring-indicator"
		/>
	</svg>
</template>

<style scoped>
.progress-ring {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	transform: rotate(-90deg);
	pointer-events: none;
}

.ring-track {
	fill: none;
	stroke: rgba(255, 255, 255, 0.28);
	stroke-width: 9;
}

.ring-indicator {
	fill: none;
	stroke: #ffffff;
	stroke-width: 9;
	stroke-linecap: round;
}
</style>
