<script setup lang="ts">
import {computed} from 'vue'
import {STAR_RACER_PALETTE} from '../../constant/palette'
import {CAR_SCALE, CAR_WHEEL_RADIUS_PIXELS} from '../../constant/physics'
import type {VehicleState} from '../../types'

const REAR_AXLE_LOCAL_X = -34
const REAR_AXLE_LOCAL_Y = -17
const BODY_CENTER_LOCAL_X = 0
const BODY_CENTER_LOCAL_Y = -42

const props = defineProps<{
	vehicle: VehicleState
	screenX: number
}>()

const transformAttribute = computed(() => {
	const totalRadians = props.vehicle.tiltRadians - props.vehicle.wheeliePitchRadians
	const degrees = (totalRadians * 180) / Math.PI
	const flipPivotBlend = props.vehicle.isRightingFlip ? Math.min(1, props.vehicle.rightingFlipRemainingRadians / 1.4) : 0
	const pivotLocalX = REAR_AXLE_LOCAL_X + (BODY_CENTER_LOCAL_X - REAR_AXLE_LOCAL_X) * flipPivotBlend
	const pivotLocalY = REAR_AXLE_LOCAL_Y + (BODY_CENTER_LOCAL_Y - REAR_AXLE_LOCAL_Y) * flipPivotBlend
	const pivotScreenX = props.screenX + pivotLocalX * CAR_SCALE
	const pivotScreenY = props.vehicle.worldY - CAR_WHEEL_RADIUS_PIXELS + (pivotLocalY - REAR_AXLE_LOCAL_Y) * CAR_SCALE

	return `translate(${pivotScreenX.toFixed(1)}, ${pivotScreenY.toFixed(1)}) rotate(${degrees.toFixed(2)}) scale(${CAR_SCALE}) translate(${-pivotLocalX.toFixed(2)}, ${-pivotLocalY.toFixed(2)})`
})

const wheelAngleDegrees = computed(
	() => ((props.vehicle.wheelRotationRadians * 180) / Math.PI) % 360,
)
</script>

<template>
	<g :transform="transformAttribute" class="racer-car">
		<!-- Three Chunky Yellow Speed Lines Behind Upper Roof -->
		<g v-if="vehicle.isBoosting" class="speed-lines">
			<line
				x1="-92"
				y1="-94"
				x2="-56"
				y2="-79"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-108"
				y1="-75"
				x2="-68"
				y2="-62"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-106"
				y1="-54"
				x2="-68"
				y2="-45"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
		</g>

		<!-- Main Hand-Drawn Cartoon Beetle Body -->
		<path
			d="M -54 -17
			   C -72 -17, -73 -48, -48 -51
			   C -44 -90, 30 -92, 39 -47
			   C 71 -46, 73 -17, 54 -17
			   Z"
			:fill="STAR_RACER_PALETTE.carBody"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.25"
			stroke-linejoin="round"
			stroke-linecap="round"
		/>

		<!-- Rear Dome Cabin Window -->
		<path
			d="M -33 -50
			   C -31 -70, -14 -74, -6 -73
			   L -6 -50
			   Z"
			:fill="STAR_RACER_PALETTE.carWindow"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Front Windscreen Window -->
		<path
			d="M 5 -73
			   C 16 -73, 25 -63, 27 -50
			   L 5 -50
			   Z"
			:fill="STAR_RACER_PALETTE.carWindow"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Rear Yellow Tail Light -->
		<path
			d="M -62 -43
			   C -52 -43, -51 -26, -62 -26
			   C -67 -29, -67 -40, -62 -43
			   Z"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Front Yellow Headlight -->
		<path
			d="M 62 -41
			   C 50 -41, 49 -22, 62 -22
			   C 67 -26, 67 -37, 62 -41
			   Z"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Rear Wheel -->
		<g :transform="`translate(-34, -17) rotate(${wheelAngleDegrees.toFixed(1)})`">
			<circle
				cx="0"
				cy="0"
				r="17"
				:fill="STAR_RACER_PALETTE.wheelRim"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.75"
			/>
			<circle cx="0" cy="0" r="4" :fill="STAR_RACER_PALETTE.carBorder"/>
			<circle cx="0" cy="-9.5" r="1.8" :fill="STAR_RACER_PALETTE.carBorder"/>
		</g>

		<!-- Front Wheel -->
		<g :transform="`translate(34, -17) rotate(${wheelAngleDegrees.toFixed(1)})`">
			<circle
				cx="0"
				cy="0"
				r="17"
				:fill="STAR_RACER_PALETTE.wheelRim"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.75"
			/>
			<circle cx="0" cy="0" r="4" :fill="STAR_RACER_PALETTE.carBorder"/>
			<circle cx="0" cy="-9.5" r="1.8" :fill="STAR_RACER_PALETTE.carBorder"/>
		</g>
	</g>
</template>
