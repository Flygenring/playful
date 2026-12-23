<script setup lang="ts">
import {computed, toRef} from 'vue'
import {useBackdropGenerator} from '@/composable/useBackdropGenerator'
import {useParentalSession} from '@/composable/useParentalSession'
import {CALM_PASTEL_THEME, DEFAULT_BACKDROP_SCENERY_COLORS} from '@/constant/colorTheme'
import type {BackdropPalette, ProceduralBackdropProps} from '@/type/graphics'

const props = withDefaults(defineProps<ProceduralBackdropProps>(), {
	seed: 42,
	scrollDistance: 0,
	palette: () => CALM_PASTEL_THEME.backdrop,
	timeOfDay: 'day',
})

const {settings} = useParentalSession()
const {sceneData, viewBoxWidth, viewBoxHeight} = useBackdropGenerator(toRef(props, 'seed'))

const activePalette = computed<Required<BackdropPalette>>(() => ({
	...DEFAULT_BACKDROP_SCENERY_COLORS,
	...props.palette,
}))

const gradientIdentifier = computed(() => `backdrop-sky-gradient-${props.seed}`)
const moonMaskIdentifier = computed(() => `backdrop-moon-mask-${props.seed}`)

const effectiveScroll = computed(() => (settings.reducedMotion ? 0 : props.scrollDistance))

const distantLayerOffset = computed(() => -((effectiveScroll.value * 0.2) % viewBoxWidth))
const midgroundLayerOffset = computed(() => -((effectiveScroll.value * 0.45) % viewBoxWidth))
const foregroundLayerOffset = computed(() => -((effectiveScroll.value * 0.8) % viewBoxWidth))

const sunPlacement = computed(() => {
	if(props.timeOfDay === 'morning') {
		return {centerX: 210, centerY: 430, radius: 58, opacity: 1}
	}
	if(props.timeOfDay === 'evening') {
		return {centerX: 990, centerY: 435, radius: 60, opacity: 1}
	}
	return {centerX: 960, centerY: 135, radius: 46, opacity: props.timeOfDay === 'day' ? 1 : 0}
})

const moonOpacity = computed(() => (props.timeOfDay === 'night' ? 1 : 0))

const starsLayerOpacity = computed(() => {
	if(props.timeOfDay === 'night') {
		return 0.95
	}
	if(props.timeOfDay === 'evening') {
		return 0.35
	}
	return 0
})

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
				<stop offset="0%" :stop-color="activePalette.skyTop"/>
				<stop offset="100%" :stop-color="activePalette.skyBottom"/>
			</linearGradient>

			<mask :id="moonMaskIdentifier">
				<rect x="0" y="0" :width="viewBoxWidth" :height="viewBoxHeight" fill="#ffffff"/>
				<circle cx="998" cy="118" r="38" fill="#000000"/>
			</mask>
		</defs>

		<rect x="0" y="0" :width="viewBoxWidth" :height="viewBoxHeight" :fill="`url(#${gradientIdentifier})`"/>

		<g class="stars-layer" :style="{opacity: starsLayerOpacity}">
			<circle
				v-for="star in sceneData.stars"
				:key="star.id"
				:cx="star.centerX"
				:cy="star.centerY"
				:r="star.radius"
				:fill="activePalette.accentStar"
				:class="['backdrop-star', {'is-twinkling': !settings.reducedMotion}]"
				:style="{animationDelay: `${star.twinkleDelaySeconds}s`}"
			/>
		</g>

		<g class="celestial-sun" :style="{opacity: sunPlacement.opacity}">
			<circle
				:cx="sunPlacement.centerX"
				:cy="sunPlacement.centerY"
				:r="sunPlacement.radius * 1.55"
				:fill="activePalette.accentStar"
				opacity="0.24"
			/>
			<circle
				:cx="sunPlacement.centerX"
				:cy="sunPlacement.centerY"
				:r="sunPlacement.radius"
				:fill="activePalette.accentStar"
			/>
		</g>

		<g class="celestial-moon" :style="{opacity: moonOpacity}">
			<circle
				cx="980"
				cy="132"
				r="44"
				:fill="activePalette.accentStar"
				:mask="`url(#${moonMaskIdentifier})`"
			/>
		</g>

		<g v-for="cloud in sceneData.clouds" :key="cloud.id" :fill="activePalette.cloudFill" opacity="0.88">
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
			<path :d="sceneData.distantHillPath" :fill="activePalette.distantHill"/>
		</g>

		<g :transform="`translate(${midgroundLayerOffset}, 0)`">
			<g
				v-for="tree in sceneData.midgroundTrees"
				:key="tree.id"
				:transform="`translate(${tree.x.toFixed(1)}, ${tree.y.toFixed(1)}) scale(${tree.scale})`"
			>
				<rect x="-7" y="-46" width="14" height="48" rx="4" :fill="activePalette.treeTrunk"/>
				<circle cx="-22" cy="-58" r="22" :fill="activePalette.treeCanopy"/>
				<circle cx="22" cy="-58" r="22" :fill="activePalette.treeCanopy"/>
				<circle cx="0" cy="-78" r="28" :fill="activePalette.treeCanopy"/>
			</g>

			<path :d="sceneData.midgroundHillPath" :fill="activePalette.midgroundHill"/>

			<g
				v-for="cow in sceneData.midgroundCows"
				:key="cow.id"
				:transform="`translate(${cow.x.toFixed(1)}, ${cow.y.toFixed(1)}) scale(${(cow.scale * cow.facingDirection).toFixed(2)}, ${cow.scale})`"
			>
				<path
					d="M -26 -24 Q -35 -20 -33 -10"
					fill="none"
					:stroke="activePalette.cowSpot"
					stroke-width="2.5"
					stroke-linecap="round"
				/>
				<rect x="-18" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="-8" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="8" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="17" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="-26" y="-34" width="50" height="26" rx="13" :fill="activePalette.cowBody"/>
				<circle cx="-10" cy="-24" r="7" :fill="activePalette.cowSpot"/>
				<circle cx="6" cy="-18" r="5.5" :fill="activePalette.cowSpot"/>
				<circle cx="25" cy="-26" r="12" :fill="activePalette.cowBody"/>
				<ellipse cx="18" cy="-35" rx="4.5" ry="2.5" transform="rotate(-25 18 -35)" :fill="activePalette.cowSpot"/>
				<ellipse cx="32" cy="-23" rx="7.5" ry="5.5" :fill="activePalette.cowMuzzle"/>
				<circle cx="25" cy="-29" r="2" :fill="activePalette.cowSpot"/>
			</g>
		</g>

		<g :transform="`translate(${foregroundLayerOffset}, 0)`">
			<g
				v-for="tree in sceneData.foregroundTrees"
				:key="tree.id"
				:transform="`translate(${tree.x.toFixed(1)}, ${tree.y.toFixed(1)}) scale(${tree.scale})`"
			>
				<rect x="-8" y="-52" width="16" height="54" rx="5" :fill="activePalette.treeTrunk"/>
				<circle cx="-24" cy="-64" r="24" :fill="activePalette.treeCanopy"/>
				<circle cx="24" cy="-64" r="24" :fill="activePalette.treeCanopy"/>
				<circle cx="0" cy="-86" r="31" :fill="activePalette.treeCanopy"/>
			</g>

			<path :d="sceneData.foregroundHillPath" :fill="activePalette.foregroundHill"/>

			<g
				v-for="cow in sceneData.foregroundCows"
				:key="cow.id"
				:transform="`translate(${cow.x.toFixed(1)}, ${cow.y.toFixed(1)}) scale(${(cow.scale * cow.facingDirection).toFixed(2)}, ${cow.scale})`"
			>
				<path
					d="M -26 -24 Q -35 -20 -33 -10"
					fill="none"
					:stroke="activePalette.cowSpot"
					stroke-width="2.5"
					stroke-linecap="round"
				/>
				<rect x="-18" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="-8" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="8" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="17" y="-12" width="5.5" height="14" rx="2.5" :fill="activePalette.cowBody"/>
				<rect x="-26" y="-34" width="50" height="26" rx="13" :fill="activePalette.cowBody"/>
				<circle cx="-10" cy="-24" r="7" :fill="activePalette.cowSpot"/>
				<circle cx="6" cy="-18" r="5.5" :fill="activePalette.cowSpot"/>
				<circle cx="25" cy="-26" r="12" :fill="activePalette.cowBody"/>
				<ellipse cx="18" cy="-35" rx="4.5" ry="2.5" transform="rotate(-25 18 -35)" :fill="activePalette.cowSpot"/>
				<ellipse cx="32" cy="-23" rx="7.5" ry="5.5" :fill="activePalette.cowMuzzle"/>
				<circle cx="25" cy="-29" r="2" :fill="activePalette.cowSpot"/>
			</g>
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
	transition: fill 900ms ease, opacity 900ms ease;
}

.backdrop-star.is-twinkling {
	animation: star-twinkle 5s ease-in-out infinite;
}

@keyframes star-twinkle {
	0%,
	100% {
		opacity: 0.35;
	}
	50% {
		opacity: 1;
	}
}
</style>
