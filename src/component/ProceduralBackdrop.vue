<script setup lang="ts">
import {computed, toRef} from 'vue'
import SceneryCow from '@/component/svg/SceneryCow.vue'
import SceneryPitTent from '@/component/svg/SceneryPitTent.vue'
import SceneryRaceFlag from '@/component/svg/SceneryRaceFlag.vue'
import SceneryTree from '@/component/svg/SceneryTree.vue'
import {useBackdropGenerator} from '@/composable/media/useBackdropGenerator.ts'
import {useParentalSession} from '@/composable/session/useParentalSession.ts'
import {CALM_PASTEL_THEME} from '@/constant/color/theme'
import {DEFAULT_BACKDROP_SCENERY_COLORS} from '@/constant/color/backdrop'
import type {BackdropPalette, ProceduralBackdropProps} from '@/type/graphics'

const props = withDefaults(defineProps<ProceduralBackdropProps>(), {
	seed: 42,
	scrollDistance: 0,
	palette: () => CALM_PASTEL_THEME.backdrop,
	timeOfDay: 'day',
	sceneryVariant: 'countryside',
	elevationRatio: 0,
})

const {settings} = useParentalSession()
const {sceneData, viewBoxWidth, viewBoxHeight} = useBackdropGenerator(toRef(props, 'seed'), toRef(props, 'elevationRatio'),)

const activePalette = computed<Required<BackdropPalette>>(() => ({
	...DEFAULT_BACKDROP_SCENERY_COLORS,
	...props.palette,
}))

const isRaceCircuit = computed(() => props.sceneryVariant === 'race-circuit')

const gradientIdentifier = computed(() => `backdrop-sky-gradient-${props.seed}`)
const moonMaskIdentifier = computed(() => `backdrop-moon-mask-${props.seed}`)

const effectiveScroll = computed(() => (settings.reducedMotion ? 0 : props.scrollDistance))

const distantLayerOffset = computed(() => -((effectiveScroll.value * 0.2) % viewBoxWidth))
const midgroundLayerOffset = computed(() => -((effectiveScroll.value * 0.45) % viewBoxWidth))
const foregroundLayerOffset = computed(() => -((effectiveScroll.value * 0.8) % viewBoxWidth))

const sunPlacement = computed(() => {
	const elevationLiftPixels = Math.round(viewBoxHeight * Math.max(0, props.elevationRatio) * 0.25)
	if(props.timeOfDay === 'morning') {
		return {centerX: 210, centerY: 430 - elevationLiftPixels, radius: 58, opacity: 1}
	}
	if(props.timeOfDay === 'evening') {
		return {centerX: 990, centerY: 435 - elevationLiftPixels, radius: 60, opacity: 1}
	}
	return {
		centerX: 960,
		centerY: Math.max(92, 135 - elevationLiftPixels),
		radius: 46,
		opacity: props.timeOfDay === 'day' ? 1 : 0,
	}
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
				<rect x="0" y="0" :width="viewBoxWidth" :height="viewBoxHeight" :fill="`url(#${gradientIdentifier})`"/>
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
			<template v-if="isRaceCircuit">
				<SceneryRaceFlag
					v-for="tree in sceneData.midgroundTrees"
					:key="tree.id"
					:tree="tree"
					:pole-color="activePalette.treeTrunk"
					:primary-color="activePalette.treeCanopy"
					:secondary-color="activePalette.cowBody"
					variant="midground"
				/>
			</template>
			<template v-else>
				<SceneryTree
					v-for="tree in sceneData.midgroundTrees"
					:key="tree.id"
					:tree="tree"
					:trunk-color="activePalette.treeTrunk"
					:canopy-color="activePalette.treeCanopy"
					variant="midground"
				/>
			</template>

			<path :d="sceneData.midgroundHillPath" :fill="activePalette.midgroundHill"/>

			<template v-if="isRaceCircuit">
				<SceneryPitTent
					v-for="cow in sceneData.midgroundCows"
					:key="cow.id"
					:cow="cow"
					:canopy-color="activePalette.treeCanopy"
					:stripe-color="activePalette.cowBody"
					:wall-color="activePalette.cowSpot"
				/>
			</template>
			<template v-else>
				<SceneryCow
					v-for="cow in sceneData.midgroundCows"
					:key="cow.id"
					:cow="cow"
					:body-color="activePalette.cowBody"
					:spot-color="activePalette.cowSpot"
					:muzzle-color="activePalette.cowMuzzle"
				/>
			</template>
		</g>

		<g :transform="`translate(${foregroundLayerOffset}, 0)`">
			<template v-if="isRaceCircuit">
				<SceneryRaceFlag
					v-for="tree in sceneData.foregroundTrees"
					:key="tree.id"
					:tree="tree"
					:pole-color="activePalette.treeTrunk"
					:primary-color="activePalette.treeCanopy"
					:secondary-color="activePalette.cowBody"
					variant="foreground"
				/>
			</template>
			<template v-else>
				<SceneryTree
					v-for="tree in sceneData.foregroundTrees"
					:key="tree.id"
					:tree="tree"
					:trunk-color="activePalette.treeTrunk"
					:canopy-color="activePalette.treeCanopy"
					variant="foreground"
				/>
			</template>

			<path :d="sceneData.foregroundHillPath" :fill="activePalette.foregroundHill"/>

			<template v-if="isRaceCircuit">
				<SceneryPitTent
					v-for="cow in sceneData.foregroundCows"
					:key="cow.id"
					:cow="cow"
					:canopy-color="activePalette.treeCanopy"
					:stripe-color="activePalette.cowBody"
					:wall-color="activePalette.cowSpot"
				/>
			</template>
			<template v-else>
				<SceneryCow
					v-for="cow in sceneData.foregroundCows"
					:key="cow.id"
					:cow="cow"
					:body-color="activePalette.cowBody"
					:spot-color="activePalette.cowSpot"
					:muzzle-color="activePalette.cowMuzzle"
				/>
			</template>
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
