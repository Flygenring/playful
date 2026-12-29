import RaceCar from '../component/vehicle/RaceCar.vue'
import Tractor from '../component/vehicle/Tractor.vue'
import MonsterTruck from '../component/vehicle/MonsterTruck.vue'
import type {VehicleState, VehicleType, VehicleDefinition} from '../types'
import {CAR_WHEEL_RADIUS_PIXELS} from './physics'

export const STAR_RACER_VEHICLES: ReadonlyArray<VehicleDefinition> = Array.of<VehicleDefinition>(
	{
		id: 'car',
		component: RaceCar,
		previewViewBox: '-160 -205 320 225',
		maxSpeedMultiplier: 1,
		accelerationMultiplier: 1.15,
		wheelRadiusPixels: CAR_WHEEL_RADIUS_PIXELS,
		terrainAmplitudeMultiplier: 1,
		wheelie: {
			torqueRate: 3.4,
			launchTorqueRate: 5.5,
			steepSlopeRadians: 0.16,
			restoreStiffness: 12,
			maximumPitchRadians: 0.42,
			tippedBackRestRadians: 0.42,
		},
	},
	{
		id: 'tractor',
		component: Tractor,
		previewViewBox: '-160 -205 320 225',
		maxSpeedMultiplier: 0.8,
		accelerationMultiplier: 1.2,
		wheelRadiusPixels: 50,
		terrainAmplitudeMultiplier: 1.22,
		wheelie: {
			torqueRate: 2.7,
			launchTorqueRate: 4,
			steepSlopeRadians: 0.19,
			restoreStiffness: 13,
			maximumPitchRadians: Math.PI * 0.88,
			tippedBackRestRadians: 2.45,
		},
	},
	{
		id: 'monster-truck',
		component: MonsterTruck,
		previewViewBox: '-165 -235 330 250',
		maxSpeedMultiplier: 1.25,
		accelerationMultiplier: 1.25,
		wheelRadiusPixels: 52,
		terrainAmplitudeMultiplier: 1.42,
		wheelie: {
			torqueRate: 3,
			launchTorqueRate: 4.5,
			steepSlopeRadians: 0.15,
			restoreStiffness: 10.5,
			maximumPitchRadians: Math.PI * 0.88,
			tippedBackRestRadians: 2.45,
		},
	},
)

export const STAR_RACER_VEHICLE_IDS: ReadonlyArray<VehicleType> = STAR_RACER_VEHICLES.map(
	(vehicle) => vehicle.id,
)

export function resolveVehicleDefinition(vehicleId: VehicleType): VehicleDefinition {
	return (
		STAR_RACER_VEHICLES.find((vehicle) => vehicle.id === vehicleId) ?? STAR_RACER_VEHICLES[0]!
	)
}

export function createVehiclePreviewState(): VehicleState {
	return {
		worldX: 0,
		worldY: 0,
		velocityX: 0,
		velocityY: 0,
		launchSurgeTimer: 0,
		wheelRotationRadians: 0,
		tiltRadians: 0,
		wheeliePitchRadians: 0,
		wheeliePitchVelocity: 0,
		isGrounded: true,
		isBoosting: false,
		isRightingFlip: false,
		rightingFlipAngularSpeed: 0,
		rightingFlipRemainingRadians: 0,
	}
}

export function resetVehicleOnTrack(
	vehicle: VehicleState,
	startWorldX: number,
	groundY: number,
	slopeAngle: number,
): void {
	Object.assign(vehicle, createVehiclePreviewState(), {
		worldX: startWorldX,
		worldY: groundY,
		tiltRadians: slopeAngle,
	})
}
