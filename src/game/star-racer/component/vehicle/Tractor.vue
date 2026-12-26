<script setup lang="ts">
import {computed} from 'vue'
import {STAR_RACER_PALETTE} from '../../constant/palette'
import {CAR_SCALE} from '../../constant/physics'
import type {VehicleState} from '../../types'

const REAR_WHEEL_TOOTH_COUNT = 12
const FRONT_WHEEL_TOOTH_COUNT = 8
const REAR_AXLE_LOCAL_X = -38
const REAR_AXLE_LOCAL_Y = -25
const REAR_WHEEL_RADIUS_PIXELS = 50
const BODY_CENTER_LOCAL_X = 0
const BODY_CENTER_LOCAL_Y = -45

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
	const pivotScreenY = props.vehicle.worldY - REAR_WHEEL_RADIUS_PIXELS + (pivotLocalY - REAR_AXLE_LOCAL_Y) * CAR_SCALE

	return `translate(${pivotScreenX.toFixed(1)}, ${pivotScreenY.toFixed(1)}) rotate(${degrees.toFixed(2)}) scale(${CAR_SCALE}) translate(${-pivotLocalX.toFixed(2)}, ${-pivotLocalY.toFixed(2)})`
})

const rearWheelAngleDegrees = computed(
	() => ((props.vehicle.wheelRotationRadians * 180) / Math.PI) % 360,
)

const frontWheelAngleDegrees = computed(
	() => ((props.vehicle.wheelRotationRadians * 1.78 * 180) / Math.PI) % 360,
)

const rearTreadAngles = Array.from(
	{length: REAR_WHEEL_TOOTH_COUNT},
	(_, index) => (index * 360) / REAR_WHEEL_TOOTH_COUNT,
)

const frontTreadAngles = Array.from(
	{length: FRONT_WHEEL_TOOTH_COUNT},
	(_, index) => (index * 360) / FRONT_WHEEL_TOOTH_COUNT,
)
</script>

<template>
	<g :transform="transformAttribute" class="racer-tractor">
		<!-- Three Chunky Yellow Speed Lines Behind Cabin -->
		<g v-if="vehicle.isBoosting" class="speed-lines">
			<line
				x1="-92"
				y1="-88"
				x2="-56"
				y2="-74"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-106"
				y1="-70"
				x2="-66"
				y2="-58"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-102"
				y1="-52"
				x2="-66"
				y2="-43"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
		</g>

		<!-- Vertical Exhaust Stack -->
		<rect
			x="31"
			y="-63"
			width="10"
			height="21"
			rx="2.5"
			:fill="STAR_RACER_PALETTE.tractorExhaust"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3"
			stroke-linejoin="round"
		/>

		<!-- Green Cabin Frame & Engine Bonnet -->
		<path
			d="M -46 -44
			   L -38 -82
			   L 14 -82
			   L 18 -44
			   L 54 -44
			   Q 62 -44, 62 -34
			   L 62 -17
			   L -52 -17
			   Q -56 -36, -46 -44
			   Z"
			:fill="STAR_RACER_PALETTE.tractorBody"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.25"
			stroke-linejoin="round"
		/>

		<!-- Rear Cabin Window -->
		<polygon
			points="-34,-48 -28,-77 -12,-77 -12,-48"
			:fill="STAR_RACER_PALETTE.carWindow"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Front Cabin Windscreen -->
		<polygon
			points="-5,-77 9,-77 13,-48 -5,-48"
			:fill="STAR_RACER_PALETTE.carWindow"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Yellow Canopy Roof Cap -->
		<path
			d="M -44 -81
			   Q -44 -90, -32 -90
			   L 12 -90
			   Q 22 -90, 22 -81
			   Z"
			:fill="STAR_RACER_PALETTE.tractorCanopy"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3"
			stroke-linejoin="round"
		/>

		<!-- Three Engine Grille Slots -->
		<line x1="25" y1="-36" x2="25" y2="-25" :stroke="STAR_RACER_PALETTE.carBorder" stroke-width="3" stroke-linecap="round"/>
		<line x1="33" y1="-36" x2="33" y2="-25" :stroke="STAR_RACER_PALETTE.carBorder" stroke-width="3" stroke-linecap="round"/>
		<line x1="41" y1="-36" x2="41" y2="-25" :stroke="STAR_RACER_PALETTE.carBorder" stroke-width="3" stroke-linecap="round"/>

		<!-- Front Yellow Headlight -->
		<path
			d="M 60 -39
			   C 50 -39, 49 -23, 60 -23
			   C 64 -26, 64 -36, 60 -39
			   Z"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Rear Mudguard Arch -->
		<path
			d="M -56 -24 C -54 -52, -16 -52, -12 -26"
			fill="none"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4"
			stroke-linecap="round"
		/>

		<!-- Oversized Rear Drive Wheel (Extends Behind Body for Back-Tip Driving) -->
		<g :transform="`translate(-38, -25) rotate(${rearWheelAngleDegrees.toFixed(1)})`">
			<g v-for="angle in rearTreadAngles" :key="angle" :transform="`rotate(${angle})`">
				<rect
					x="-3.5"
					y="-27.5"
					width="7"
					height="5"
					rx="1.5"
					:fill="STAR_RACER_PALETTE.carBorder"
				/>
			</g>
			<circle
				cx="0"
				cy="0"
				r="24.5"
				:fill="STAR_RACER_PALETTE.tractorExhaust"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.75"
			/>
			<circle
				cx="0"
				cy="0"
				r="10"
				:fill="STAR_RACER_PALETTE.tractorCanopy"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3"
			/>
			<circle cx="0" cy="-16" r="2.2" :fill="STAR_RACER_PALETTE.carBorder"/>
		</g>

		<!-- Smaller Front Wheel -->
		<g :transform="`translate(36, -14) rotate(${frontWheelAngleDegrees.toFixed(1)})`">
			<g v-for="angle in frontTreadAngles" :key="angle" :transform="`rotate(${angle})`">
				<rect
					x="-2.5"
					y="-16.2"
					width="5"
					height="4"
					rx="1.2"
					:fill="STAR_RACER_PALETTE.carBorder"
				/>
			</g>
			<circle
				cx="0"
				cy="0"
				r="14"
				:fill="STAR_RACER_PALETTE.tractorExhaust"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.25"
			/>
			<circle
				cx="0"
				cy="0"
				r="6"
				:fill="STAR_RACER_PALETTE.tractorCanopy"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="2.5"
			/>
			<circle cx="0" cy="-9.5" r="1.6" :fill="STAR_RACER_PALETTE.carBorder"/>
		</g>
	</g>
</template>
