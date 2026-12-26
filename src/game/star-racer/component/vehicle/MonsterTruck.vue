<script setup lang="ts">
import {computed} from 'vue'
import {STAR_RACER_PALETTE} from '../../constant/palette'
import {CAR_SCALE} from '../../constant/physics'
import type {VehicleState} from '../../types'

const WHEEL_TOOTH_COUNT = 14
const REAR_AXLE_LOCAL_X = -38
const REAR_AXLE_LOCAL_Y = -26
const FRONT_AXLE_LOCAL_X = 38
const MONSTER_WHEEL_RADIUS_PIXELS = 52
const BODY_CENTER_LOCAL_X = 0
const BODY_CENTER_LOCAL_Y = -52

const props = defineProps<{
	vehicle: VehicleState
	screenX: number
}>()

const transformAttribute = computed(() => {
	const totalRadians = props.vehicle.tiltRadians - props.vehicle.wheeliePitchRadians
	const degrees = (totalRadians * 180) / Math.PI
	const flipPivotBlend = props.vehicle.isRightingFlip
		? Math.min(1, props.vehicle.rightingFlipRemainingRadians / 1.4)
		: 0
	const pivotLocalX =
		REAR_AXLE_LOCAL_X + (BODY_CENTER_LOCAL_X - REAR_AXLE_LOCAL_X) * flipPivotBlend
	const pivotLocalY =
		REAR_AXLE_LOCAL_Y + (BODY_CENTER_LOCAL_Y - REAR_AXLE_LOCAL_Y) * flipPivotBlend
	const pivotScreenX = props.screenX + pivotLocalX * CAR_SCALE
	const pivotScreenY =
		props.vehicle.worldY - MONSTER_WHEEL_RADIUS_PIXELS + (pivotLocalY - REAR_AXLE_LOCAL_Y) * CAR_SCALE

	return `translate(${pivotScreenX.toFixed(1)}, ${pivotScreenY.toFixed(1)}) rotate(${degrees.toFixed(2)}) scale(${CAR_SCALE}) translate(${-pivotLocalX.toFixed(2)}, ${-pivotLocalY.toFixed(2)})`
})

const wheelAngleDegrees = computed(
	() => ((props.vehicle.wheelRotationRadians * 180) / Math.PI) % 360,
)

const treadAngles = Array.from(
	{length: WHEEL_TOOTH_COUNT},
	(_, index) => (index * 360) / WHEEL_TOOTH_COUNT,
)
</script>

<template>
	<g :transform="transformAttribute" class="racer-monster-truck">
		<!-- Three Chunky Yellow Speed Lines Behind Roof -->
		<g v-if="vehicle.isBoosting" class="speed-lines">
			<line
				x1="-96"
				y1="-102"
				x2="-58"
				y2="-88"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-112"
				y1="-82"
				x2="-70"
				y2="-70"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
			<line
				x1="-106"
				y1="-62"
				x2="-68"
				y2="-53"
				:stroke="STAR_RACER_PALETTE.starFill"
				stroke-width="5.5"
				stroke-linecap="round"
			/>
		</g>

		<!-- Heavy-Duty Lifted Suspension Struts -->
		<line
			x1="-38"
			y1="-26"
			x2="-24"
			y2="-54"
			:stroke="STAR_RACER_PALETTE.monsterSuspension"
			stroke-width="6"
			stroke-linecap="round"
		/>
		<line
			x1="-38"
			y1="-26"
			x2="-14"
			y2="-54"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linecap="round"
		/>
		<line
			x1="38"
			y1="-26"
			x2="24"
			y2="-54"
			:stroke="STAR_RACER_PALETTE.monsterSuspension"
			stroke-width="6"
			stroke-linecap="round"
		/>
		<line
			x1="38"
			y1="-26"
			x2="14"
			y2="-54"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="4.5"
			stroke-linecap="round"
		/>

		<!-- Undercarriage Skid Chassis -->
		<rect
			x="-32"
			y="-56"
			width="64"
			height="10"
			rx="4"
			:fill="STAR_RACER_PALETTE.tyreFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3"
		/>

		<!-- Lifted Monster Pickup Truck Body -->
		<path
			d="M -60 -52
			   L -60 -74
			   L -24 -74
			   L -14 -98
			   L 24 -98
			   L 34 -74
			   L 62 -72
			   Q 68 -70, 68 -60
			   L 68 -52
			   Z"
			:fill="STAR_RACER_PALETTE.monsterBody"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="3.5"
			stroke-linejoin="round"
		/>

		<!-- Racing Lightning / Flame Side Stripe -->
		<polygon
			points="-54,-61 6,-61 -4,-68 58,-65 18,-56 26,-53 -54,-55"
			:fill="STAR_RACER_PALETTE.monsterAccent"
		/>

		<!-- Pickup Cabin Window -->
		<polygon
			points="-18,-76 -10,-93 19,-93 26,-76"
			:fill="STAR_RACER_PALETTE.carWindow"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.75"
			stroke-linejoin="round"
		/>

		<!-- Roof Roll-Bar Light Pod -->
		<rect
			x="-6"
			y="-104"
			width="22"
			height="6"
			rx="3"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.5"
		/>

		<!-- Front Headlight & Bullbar -->
		<rect
			x="63"
			y="-68"
			width="7"
			height="11"
			rx="3"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.carBorder"
			stroke-width="2.5"
		/>

		<!-- Oversized Knobby Rear Monster Tyre -->
		<g :transform="`translate(${REAR_AXLE_LOCAL_X}, ${REAR_AXLE_LOCAL_Y}) rotate(${wheelAngleDegrees.toFixed(1)})`">
			<g v-for="angle in treadAngles" :key="angle" :transform="`rotate(${angle})`">
				<rect
					x="-4"
					y="-29"
					width="8"
					height="5.5"
					rx="1.5"
					:fill="STAR_RACER_PALETTE.carBorder"
				/>
			</g>
			<circle
				cx="0"
				cy="0"
				r="25.5"
				:fill="STAR_RACER_PALETTE.tyreFill"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.75"
			/>
			<circle
				cx="0"
				cy="0"
				r="11.5"
				:fill="STAR_RACER_PALETTE.monsterAccent"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3"
			/>
			<circle cx="0" cy="0" r="4.5" :fill="STAR_RACER_PALETTE.starFill"/>
		</g>

		<!-- Oversized Knobby Front Monster Tyre -->
		<g :transform="`translate(${FRONT_AXLE_LOCAL_X}, ${REAR_AXLE_LOCAL_Y}) rotate(${wheelAngleDegrees.toFixed(1)})`">
			<g v-for="angle in treadAngles" :key="angle" :transform="`rotate(${angle})`">
				<rect
					x="-4"
					y="-29"
					width="8"
					height="5.5"
					rx="1.5"
					:fill="STAR_RACER_PALETTE.carBorder"
				/>
			</g>
			<circle
				cx="0"
				cy="0"
				r="25.5"
				:fill="STAR_RACER_PALETTE.tyreFill"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3.75"
			/>
			<circle
				cx="0"
				cy="0"
				r="11.5"
				:fill="STAR_RACER_PALETTE.monsterAccent"
				:stroke="STAR_RACER_PALETTE.carBorder"
				stroke-width="3"
			/>
			<circle cx="0" cy="0" r="4.5" :fill="STAR_RACER_PALETTE.starFill"/>
		</g>
	</g>
</template>
