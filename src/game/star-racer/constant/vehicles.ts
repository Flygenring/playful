import RaceCar from '../component/vehicle/RaceCar.vue'
import Tractor from '../component/vehicle/Tractor.vue'
import type {RacerCarState, RacerVehicleType, VehicleDefinition} from '../types'
import {CAR_WHEEL_RADIUS_PIXELS} from './physics'

export const STAR_RACER_VEHICLES: ReadonlyArray<VehicleDefinition> = Array.of<VehicleDefinition>(
	{
		id: 'car',
		component: RaceCar,
		previewViewBox: '-160 -205 320 225',
		maxSpeedMultiplier: 1,
		accelerationMultiplier: 1,
		wheelRadiusPixels: CAR_WHEEL_RADIUS_PIXELS,
		wheelie: null,
	},
	{
		id: 'tractor',
		component: Tractor,
		previewViewBox: '-160 -205 320 225',
		maxSpeedMultiplier: 0.8,
		accelerationMultiplier: 1.32,
		wheelRadiusPixels: 50,
		wheelie: {
			torqueRate: 4.6,
			steepSlopeRadians: 0.24,
			restoreStiffness: 14,
			tippedBackRestRadians: 2.45,
		},
	},
)

export const STAR_RACER_VEHICLE_IDS: ReadonlyArray<RacerVehicleType> = STAR_RACER_VEHICLES.map(
	(vehicle) => vehicle.id,
)

export function resolveVehicleDefinition(vehicleId: RacerVehicleType): VehicleDefinition {
	return (
		STAR_RACER_VEHICLES.find((vehicle) => vehicle.id === vehicleId) ?? STAR_RACER_VEHICLES[0]!
	)
}

export function createVehiclePreviewState(): RacerCarState {
	return {
		worldX: 0,
		worldY: 0,
		velocityX: 0,
		velocityY: 0,
		wheelRotationRadians: 0,
		tiltRadians: 0,
		wheeliePitchRadians: 0,
		wheeliePitchVelocity: 0,
		isGrounded: true,
		isBoosting: false,
	}
}
