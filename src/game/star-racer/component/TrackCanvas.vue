<script setup lang="ts">
import Star from './Star.vue'
import {resolveObstacleComponent} from '../constant/obstacles'
import {STAR_RACER_PALETTE} from '../constant/palette'
import type {
	ExhaustSmokePuff,
	StarCollectible,
	TrackObstacle,
	VehicleDefinition,
	VehicleState,
	VehicleWorldTheme,
} from '../types'

defineProps<{
	viewBoxOriginY: number
	viewBoxWidth: number
	viewBoxHeight: number
	terrainPath: string
	worldTheme: VehicleWorldTheme
	obstacles: ReadonlyArray<TrackObstacle>
	stars: ReadonlyArray<StarCollectible>
	smokePuffs: ReadonlyArray<ExhaustSmokePuff>
	cameraWorldX: number
	activeVehicle: VehicleDefinition
	vehicle: VehicleState
	vehicleScreenX: number
}>()
</script>

<template>
	<svg
		class="track-canvas"
		:viewBox="`0 ${viewBoxOriginY} ${viewBoxWidth} ${viewBoxHeight}`"
		preserveAspectRatio="xMidYMid slice"
		aria-hidden="true"
	>
		<!-- Foreground Rolling Track Surface -->
		<path
			:d="terrainPath"
			:fill="worldTheme.trackFill"
			:stroke="worldTheme.trackBorder"
			stroke-width="11"
			stroke-linejoin="round"
		/>

		<!-- Optional Alternating Racing Kerb Rim Along Top Edge -->
		<path
			v-if="worldTheme.trackKerbBase"
			:d="terrainPath"
			fill="none"
			:stroke="worldTheme.trackKerbBase"
			stroke-width="6.5"
			stroke-linejoin="round"
		/>
		<path
			v-if="worldTheme.trackKerbStripe"
			:d="terrainPath"
			fill="none"
			:stroke="worldTheme.trackKerbStripe"
			stroke-width="6.5"
			stroke-dasharray="38 38"
			:stroke-dashoffset="(cameraWorldX % 76).toFixed(1)"
			stroke-linejoin="round"
		/>

		<!-- Vehicle-Themed Track Obstacles -->
		<component
			:is="resolveObstacleComponent(obstacle.kind)"
			v-for="obstacle in obstacles"
			:key="`obstacle-${obstacle.id}`"
			:obstacle="obstacle"
			:camera-world-x="cameraWorldX"
			:opacity="obstacle.opacity.toFixed(2)"
		/>

		<!-- Floating Collectible Stars -->
		<Star
			v-for="star in stars"
			:key="star.id"
			:star="star"
			:camera-world-x="cameraWorldX"
		/>

		<!-- Rising & Fading World-Space Exhaust Smoke Puffs -->
		<g
			v-for="puff in smokePuffs"
			:key="`smoke-${puff.id}`"
			:transform="`translate(${(puff.worldX - cameraWorldX).toFixed(1)}, ${puff.worldY.toFixed(1)})`"
			:opacity="Math.max(0, puff.opacity).toFixed(2)"
			class="exhaust-smoke-puff"
		>
			<circle
				cx="0"
				cy="0"
				:r="puff.radius.toFixed(1)"
				:fill="STAR_RACER_PALETTE.tractorSmoke"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="4"
			/>
		</g>

		<!-- Selected Cartoon Vehicle -->
		<component :is="activeVehicle.component" :vehicle="vehicle" :screen-x="vehicleScreenX"/>
	</svg>
</template>

<style scoped>
.track-canvas {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	display: block;
	pointer-events: none;
}
</style>
