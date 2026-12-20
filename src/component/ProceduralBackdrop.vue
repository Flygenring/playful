<script setup lang="ts">
import {computed, toRef} from 'vue'
import {useBackdropGenerator} from '@/composable/useBackdropGenerator'
import {useParentalSession} from '@/composable/useParentalSession'
import {CALM_PASTEL_THEME} from '@/constant/colorTheme'
import type {ProceduralBackdropProps} from '@/type/graphics'

const props = withDefaults(defineProps<ProceduralBackdropProps>(), {
	seed: 42,
	scrollDistance: 0,
	palette: () => CALM_PASTEL_THEME.backdrop,
})

const {settings} = useParentalSession()
const {sceneData, viewBoxWidth, viewBoxHeight} = useBackdropGenerator(toRef(props, 'seed'))

const gradientIdentifier = computed(() => `backdrop-sky-gradient-${props.seed}`)

const effectiveScroll = computed(() => (settings.reducedMotion ? 0 : props.scrollDistance))

const distantLayerOffset = computed(() => -((effectiveScroll.value * 0.2) % viewBoxWidth))
const midgroundLayerOffset = computed(() => -((effectiveScroll.value * 0.45) % viewBoxWidth))
const foregroundLayerOffset = computed(() => -((effectiveScroll.value * 0.8) % viewBoxWidth))

function computeCloudOffsetX(initialX: number, speedMultiplier: number): number {
	const wrappedX = (initialX - effectiveScroll.value * 0.15 * speedMultiplier) % (viewBoxWidth + 200)
	return wrappedX < -100 ? wrappedX + viewBoxWidth + 200 : wrappedX
}
</script>

<template>
	<svg
		class="procedural-backdrop"
		:viewBox="`0 0 ${viewBoxWidth} ${viewBoxHeight}`"
		preserveAspectRatio="xMidYMid slice"
		aria-hidden="true"
	>
		<defs>
			<linearGradient :id="gradientIdentifier" x1="0%" y1="0%" x2="0%" y2="100%">
				<stop offset="0%" :stop-color="props.palette.skyTop"/>
				<stop offset="100%" :stop-color="props.palette.skyBottom"/>
			</linearGradient>
		</defs>

		<rect x="0" y="0" :width="viewBoxWidth" :height="viewBoxHeight" :fill="`url(#${gradientIdentifier})`"/>

		<g v-for="cloud in sceneData.clouds" :key="cloud.id" :fill="props.palette.cloudFill" opacity="0.88">
			<circle
				:cx="computeCloudOffsetX(cloud.centerX, cloud.speedMultiplier)"
				:cy="cloud.centerY"
				:r="cloud.radius"
			/>
			<circle
				:cx="computeCloudOffsetX(cloud.centerX, cloud.speedMultiplier) + cloud.radius * 0.75"
				:cy="cloud.centerY + cloud.radius * 0.15"
				:r="cloud.radius * 0.75"
			/>
			<circle
				:cx="computeCloudOffsetX(cloud.centerX, cloud.speedMultiplier) - cloud.radius * 0.75"
				:cy="cloud.centerY + cloud.radius * 0.2"
				:r="cloud.radius * 0.68"
			/>
		</g>

		<g :transform="`translate(${distantLayerOffset}, 0)`">
			<path :d="sceneData.distantHillPath" :fill="props.palette.distantHill"/>
		</g>

		<g :transform="`translate(${midgroundLayerOffset}, 0)`">
			<path :d="sceneData.midgroundHillPath" :fill="props.palette.midgroundHill"/>
		</g>

		<g :transform="`translate(${foregroundLayerOffset}, 0)`">
			<path :d="sceneData.foregroundHillPath" :fill="props.palette.foregroundHill"/>
		</g>
	</svg>
</template>

<style scoped>
.procedural-backdrop {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
}

.procedural-backdrop stop {
	transition: stop-color 900ms ease;
}

.procedural-backdrop path,
.procedural-backdrop g {
	transition: fill 900ms ease;
}
</style>
