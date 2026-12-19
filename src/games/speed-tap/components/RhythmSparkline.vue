<script setup lang="ts">
import {computed} from 'vue'
import {useLocale} from '@/composables/useLocale'
import {
	SPARKLINE_BUCKET_SECONDS,
	SPARKLINE_LIVE_WINDOW_SECONDS,
	SPARKLINE_PADDING_X,
	SPARKLINE_PADDING_Y,
	SPARKLINE_VIEWBOX_HEIGHT,
	SPARKLINE_VIEWBOX_WIDTH,
} from '../constants/round'

const LIVE_MAXIMUM_BUCKETS = Math.round(SPARKLINE_LIVE_WINDOW_SECONDS / SPARKLINE_BUCKET_SECONDS)

const props = defineProps<{
	buckets: ReadonlyArray<number>
	playtimeSeconds: number
	totalScore: number
	isLive?: boolean
}>()

const {messages, formatText} = useLocale()

const visibleBuckets = computed<ReadonlyArray<number>>(() => {
	if(props.isLive && props.buckets.length > LIVE_MAXIMUM_BUCKETS) {
		return props.buckets.slice(-LIVE_MAXIMUM_BUCKETS)
	}
	return props.buckets
})

const normalizedBuckets = computed<ReadonlyArray<number>>(() => {
	if(visibleBuckets.value.length === 0) {
		return Array.of(0, 0)
	}
	if(visibleBuckets.value.length === 1) {
		const singleValue = visibleBuckets.value.at(0) ?? 0
		return Array.of(singleValue, singleValue)
	}
	return visibleBuckets.value
})

const averageTapsPerSecond = computed(() => {
	const safePlaytime = Math.max(0.1, props.playtimeSeconds)
	return (props.totalScore / safePlaytime).toFixed(1)
})

const peakTapsPerSecond = computed(() => {
	const maximumBucket = Math.max(...normalizedBuckets.value, 0)
	return (maximumBucket / SPARKLINE_BUCKET_SECONDS).toFixed(1)
})

const startTimeAxis = computed(() => {
	if(props.isLive && props.playtimeSeconds > SPARKLINE_LIVE_WINDOW_SECONDS) {
		return `${(props.playtimeSeconds - SPARKLINE_LIVE_WINDOW_SECONDS).toFixed(1)}s`
	}
	return '0.0s'
})

const middleTimeAxis = computed(() => {
	if(props.isLive && props.playtimeSeconds > SPARKLINE_LIVE_WINDOW_SECONDS) {
		return `${(props.playtimeSeconds - SPARKLINE_LIVE_WINDOW_SECONDS / 2).toFixed(1)}s`
	}
	return `${(props.playtimeSeconds / 2).toFixed(1)}s`
})

const endTimeAxis = computed(() => `${props.playtimeSeconds.toFixed(1)}s`)

const polylinePoints = computed(() => {
	const series = normalizedBuckets.value
	const maximumValue = Math.max(...series, 1)
	const drawableWidth = SPARKLINE_VIEWBOX_WIDTH - SPARKLINE_PADDING_X * 2
	const drawableHeight = SPARKLINE_VIEWBOX_HEIGHT - SPARKLINE_PADDING_Y * 2

	return series
		.map((value, index) => {
			const coordinateX = SPARKLINE_PADDING_X + (index / (series.length - 1)) * drawableWidth
			const coordinateY =
				SPARKLINE_VIEWBOX_HEIGHT - SPARKLINE_PADDING_Y - (value / maximumValue) * drawableHeight
			return `${coordinateX.toFixed(1)},${coordinateY.toFixed(1)}`
		})
		.join(' ')
})
</script>

<template>
	<div class="rhythm-card">
		<div class="rhythm-metrics">
			<div class="metric-column">
				<span class="metric-heading">{{ messages.games.speedTapContent.averageSpeedLabel }}</span>
				<span class="metric-reading">
					{{ averageTapsPerSecond }}
					<small>{{ messages.games.speedTapContent.tapsPerSecondUnit }}</small>
				</span>
			</div>
			<div class="metric-divider"/>
			<div class="metric-column">
				<span class="metric-heading">{{ messages.games.speedTapContent.peakBurstLabel }}</span>
				<span class="metric-reading">
					{{ peakTapsPerSecond }}
					<small>{{ messages.games.speedTapContent.tapsPerSecondUnit }}</small>
				</span>
			</div>
		</div>

		<div class="sparkline-container">
			<svg
				class="sparkline-graphic"
				:viewBox="`0 0 ${SPARKLINE_VIEWBOX_WIDTH} ${SPARKLINE_VIEWBOX_HEIGHT}`"
				:aria-label="
					formatText(messages.games.speedTapContent.sparklineAria, {duration: endTimeAxis})
				"
			>
				<polyline
					:points="polylinePoints"
					fill="none"
					stroke="rgba(255, 255, 255, 0.92)"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2.75"
				/>
			</svg>
			<div class="sparkline-axis">
				<span>{{ startTimeAxis }}</span>
				<span>{{ middleTimeAxis }}</span>
				<span>{{ endTimeAxis }}</span>
			</div>
		</div>
	</div>
</template>

<style scoped>
.rhythm-card {
	width: 100%;
	padding: 0.75rem 1rem;
	border-radius: 1rem;
	background: rgba(15, 23, 42, 0.22);
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
}

.rhythm-metrics {
	display: flex;
	align-items: center;
	justify-content: space-around;
}

.metric-column {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.15rem;
}

.metric-heading {
	font-size: 0.68rem;
	font-weight: 800;
	letter-spacing: 0.05em;
	opacity: 0.85;
}

.metric-reading {
	font-size: 1.15rem;
	font-weight: 900;
}

.metric-reading small {
	font-size: 0.72rem;
	font-weight: 700;
	opacity: 0.9;
}

.metric-divider {
	width: 1px;
	height: 1.75rem;
	background: rgba(255, 255, 255, 0.25);
}

.sparkline-container {
	display: flex;
	flex-direction: column;
}

.sparkline-graphic {
	width: 100%;
	height: 3.25rem;
	overflow: visible;
}

.sparkline-axis {
	display: flex;
	justify-content: space-between;
	font-size: 0.68rem;
	font-weight: 700;
	opacity: 0.78;
}
</style>
