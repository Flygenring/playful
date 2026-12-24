import {
	ACCELERATION_PIXELS_PER_SECOND_SQ,
	COAST_DECELERATION_PIXELS_PER_SECOND_SQ,
	CREST_LAUNCH_THRESHOLD_PIXELS_PER_SECOND,
	FORWARD_MAX_SPEED_PIXELS_PER_SECOND,
	GENTLE_SPEED_SCALE,
	GRAVITY_PIXELS_PER_SECOND_SQ,
	HOP_IMPULSE_PIXELS_PER_SECOND,
	REVERSE_MAX_SPEED_PIXELS_PER_SECOND,
	SLOPE_GRAVITY_INFLUENCE,
	UPHILL_MINIMUM_ASSIST_SPEED,
} from '../constant/physics'
import {resolveVehicleDefinition} from '../constant/vehicles'
import type {VehicleState, VehicleType} from '../types'
import {evaluateTerrainHeight, evaluateTerrainSlopeAngle, type TrackHarmonic} from './track'

export interface VehicleStepParameters {
	readonly vehicle: VehicleState
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly vehicleType: VehicleType
	readonly gentleSpeed: boolean
	readonly isForwardHeld: boolean
	readonly isReverseHeld: boolean
	readonly deltaSeconds: number
	readonly onLanded: () => void
}

/**
 * Advances vehicle horizontal velocity, hill-following, crest launches, wheelie pitch,
 * and airborne gravity for one simulation frame.
 */
export function stepVehiclePhysics(parameters: VehicleStepParameters): void {
	const {
		vehicle,
		harmonics,
		vehicleType,
		gentleSpeed,
		isForwardHeld,
		isReverseHeld,
		deltaSeconds,
		onLanded,
	} = parameters

	const vehicleConfig = resolveVehicleDefinition(vehicleType)
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const maxForwardSpeed =
		FORWARD_MAX_SPEED_PIXELS_PER_SECOND * speedScale * vehicleConfig.maxSpeedMultiplier
	const previousGroundY = vehicle.worldY
	const maxReverseSpeed = REVERSE_MAX_SPEED_PIXELS_PER_SECOND * speedScale
	const acceleration =
		ACCELERATION_PIXELS_PER_SECOND_SQ * speedScale * vehicleConfig.accelerationMultiplier
	const deceleration = COAST_DECELERATION_PIXELS_PER_SECOND_SQ * speedScale

	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)
	const slopePull = Math.sin(slopeAngle) * SLOPE_GRAVITY_INFLUENCE * speedScale

	if(isForwardHeld && !isReverseHeld) {
		vehicle.velocityX = Math.min(
			maxForwardSpeed,
			vehicle.velocityX + (acceleration + slopePull) * deltaSeconds,
		)
		if(vehicle.velocityX < UPHILL_MINIMUM_ASSIST_SPEED * speedScale) {
			vehicle.velocityX = UPHILL_MINIMUM_ASSIST_SPEED * speedScale
		}
		vehicle.isBoosting = vehicle.velocityX > maxForwardSpeed * 0.72
	} else if(isReverseHeld && !isForwardHeld) {
		vehicle.velocityX = Math.max(maxReverseSpeed, vehicle.velocityX - acceleration * deltaSeconds)
		vehicle.isBoosting = false
	} else {
		vehicle.isBoosting = false
		if(Math.abs(vehicle.velocityX) <= deceleration * deltaSeconds) {
			vehicle.velocityX = 0
		} else {
			const dragDirection = vehicle.velocityX > 0 ? -1 : 1
			vehicle.velocityX += dragDirection * deceleration * deltaSeconds
		}
	}

	vehicle.worldX = Math.max(0, vehicle.worldX + vehicle.velocityX * deltaSeconds)
	vehicle.wheelRotationRadians += (vehicle.velocityX * deltaSeconds) / vehicleConfig.wheelRadiusPixels

	const groundY = evaluateTerrainHeight(harmonics, vehicle.worldX)
	const nextSlopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)

	const wheeliePhysics = vehicleConfig.wheelie
	if(!wheeliePhysics) {
		vehicle.wheeliePitchRadians = 0
		vehicle.wheeliePitchVelocity = 0
	} else {
		const isHardUphillDrive =
			vehicle.isGrounded &&
			isForwardHeld &&
			!isReverseHeld &&
			slopeAngle < -wheeliePhysics.steepSlopeRadians &&
			vehicle.velocityX < maxForwardSpeed * 0.92

		if(isHardUphillDrive) {
			const steepnessFactor = Math.min(
				2.2,
				(-slopeAngle - wheeliePhysics.steepSlopeRadians) * 4.5,
			)
			vehicle.wheeliePitchVelocity += wheeliePhysics.torqueRate * steepnessFactor * deltaSeconds
		} else if(vehicle.wheeliePitchRadians > Math.PI * 0.52) {
			vehicle.wheeliePitchVelocity +=
				(wheeliePhysics.tippedBackRestRadians - vehicle.wheeliePitchRadians) * 10 * deltaSeconds
		} else {
			vehicle.wheeliePitchVelocity -=
				vehicle.wheeliePitchRadians * wheeliePhysics.restoreStiffness * deltaSeconds
		}
		vehicle.wheeliePitchVelocity *= Math.max(0, 1 - deltaSeconds * 5.5)
		vehicle.wheeliePitchRadians = Math.max(
			0,
			Math.min(Math.PI * 0.92, vehicle.wheeliePitchRadians + vehicle.wheeliePitchVelocity * deltaSeconds),
		)
	}

	if(vehicle.isGrounded) {
		const terrainVelocityY = deltaSeconds > 0 ? (groundY - previousGroundY) / deltaSeconds : 0
		if(terrainVelocityY - vehicle.velocityY > CREST_LAUNCH_THRESHOLD_PIXELS_PER_SECOND * speedScale) {
			vehicle.isGrounded = false
			vehicle.worldY = previousGroundY + vehicle.velocityY * deltaSeconds
			vehicle.tiltRadians += (nextSlopeAngle * 0.45 - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 8)
		} else {
			vehicle.worldY = groundY
			vehicle.velocityY = terrainVelocityY
			vehicle.tiltRadians += (nextSlopeAngle - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 14)
		}
	} else {
		vehicle.velocityY += GRAVITY_PIXELS_PER_SECOND_SQ * speedScale * deltaSeconds
		vehicle.worldY += vehicle.velocityY * deltaSeconds
		vehicle.tiltRadians += (nextSlopeAngle * 0.45 - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 8)

		if(vehicle.worldY >= groundY) {
			vehicle.worldY = groundY
			vehicle.velocityY = 0
			vehicle.isGrounded = true
			onLanded()
		}
	}
}

/**
 * Launches a grounded vehicle upward into a hop, preserving upward terrain slope momentum.
 */
export function launchVehicleHop(
	vehicle: VehicleState,
	harmonics: ReadonlyArray<TrackHarmonic>,
	gentleSpeed: boolean,
): boolean {
	if(!vehicle.isGrounded) {
		return false
	}
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)
	const terrainVelocityY = Math.min(0, vehicle.velocityX * Math.tan(slopeAngle))
	vehicle.isGrounded = false
	vehicle.velocityY = terrainVelocityY + HOP_IMPULSE_PIXELS_PER_SECOND * speedScale
	vehicle.wheeliePitchRadians = 0
	vehicle.wheeliePitchVelocity = 0
	return true
}
