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
import type {RacerCarState, RacerVehicleType} from '../types'
import {evaluateTerrainHeight, evaluateTerrainSlopeAngle, type TrackHarmonic} from './track'

export interface VehicleStepParameters {
	readonly car: RacerCarState
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly vehicleType: RacerVehicleType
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
		car,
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
	const previousGroundY = car.worldY
	const maxReverseSpeed = REVERSE_MAX_SPEED_PIXELS_PER_SECOND * speedScale
	const acceleration =
		ACCELERATION_PIXELS_PER_SECOND_SQ * speedScale * vehicleConfig.accelerationMultiplier
	const deceleration = COAST_DECELERATION_PIXELS_PER_SECOND_SQ * speedScale

	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)
	const slopePull = Math.sin(slopeAngle) * SLOPE_GRAVITY_INFLUENCE * speedScale

	if(isForwardHeld && !isReverseHeld) {
		car.velocityX = Math.min(
			maxForwardSpeed,
			car.velocityX + (acceleration + slopePull) * deltaSeconds,
		)
		if(car.velocityX < UPHILL_MINIMUM_ASSIST_SPEED * speedScale) {
			car.velocityX = UPHILL_MINIMUM_ASSIST_SPEED * speedScale
		}
		car.isBoosting = car.velocityX > maxForwardSpeed * 0.72
	} else if(isReverseHeld && !isForwardHeld) {
		car.velocityX = Math.max(maxReverseSpeed, car.velocityX - acceleration * deltaSeconds)
		car.isBoosting = false
	} else {
		car.isBoosting = false
		if(Math.abs(car.velocityX) <= deceleration * deltaSeconds) {
			car.velocityX = 0
		} else {
			const dragDirection = car.velocityX > 0 ? -1 : 1
			car.velocityX += dragDirection * deceleration * deltaSeconds
		}
	}

	car.worldX = Math.max(0, car.worldX + car.velocityX * deltaSeconds)
	car.wheelRotationRadians += (car.velocityX * deltaSeconds) / vehicleConfig.wheelRadiusPixels

	const groundY = evaluateTerrainHeight(harmonics, car.worldX)
	const nextSlopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)

	const wheeliePhysics = vehicleConfig.wheelie
	if(!wheeliePhysics) {
		car.wheeliePitchRadians = 0
		car.wheeliePitchVelocity = 0
	} else {
		const isHardUphillDrive =
			car.isGrounded &&
			isForwardHeld &&
			!isReverseHeld &&
			slopeAngle < -wheeliePhysics.steepSlopeRadians &&
			car.velocityX < maxForwardSpeed * 0.92

		if(isHardUphillDrive) {
			const steepnessFactor = Math.min(
				2.2,
				(-slopeAngle - wheeliePhysics.steepSlopeRadians) * 4.5,
			)
			car.wheeliePitchVelocity += wheeliePhysics.torqueRate * steepnessFactor * deltaSeconds
		} else if(car.wheeliePitchRadians > Math.PI * 0.52) {
			car.wheeliePitchVelocity +=
				(wheeliePhysics.tippedBackRestRadians - car.wheeliePitchRadians) * 10 * deltaSeconds
		} else {
			car.wheeliePitchVelocity -=
				car.wheeliePitchRadians * wheeliePhysics.restoreStiffness * deltaSeconds
		}
		car.wheeliePitchVelocity *= Math.max(0, 1 - deltaSeconds * 5.5)
		car.wheeliePitchRadians = Math.max(
			0,
			Math.min(Math.PI * 0.92, car.wheeliePitchRadians + car.wheeliePitchVelocity * deltaSeconds),
		)
	}

	if(car.isGrounded) {
		const terrainVelocityY = deltaSeconds > 0 ? (groundY - previousGroundY) / deltaSeconds : 0
		if(terrainVelocityY - car.velocityY > CREST_LAUNCH_THRESHOLD_PIXELS_PER_SECOND * speedScale) {
			car.isGrounded = false
			car.worldY = previousGroundY + car.velocityY * deltaSeconds
			car.tiltRadians += (nextSlopeAngle * 0.45 - car.tiltRadians) * Math.min(1, deltaSeconds * 8)
		} else {
			car.worldY = groundY
			car.velocityY = terrainVelocityY
			car.tiltRadians += (nextSlopeAngle - car.tiltRadians) * Math.min(1, deltaSeconds * 14)
		}
	} else {
		car.velocityY += GRAVITY_PIXELS_PER_SECOND_SQ * speedScale * deltaSeconds
		car.worldY += car.velocityY * deltaSeconds
		car.tiltRadians += (nextSlopeAngle * 0.45 - car.tiltRadians) * Math.min(1, deltaSeconds * 8)

		if(car.worldY >= groundY) {
			car.worldY = groundY
			car.velocityY = 0
			car.isGrounded = true
			onLanded()
		}
	}
}

/**
 * Launches a grounded vehicle upward into a hop, preserving upward terrain slope momentum.
 */
export function launchVehicleHop(
	car: RacerCarState,
	harmonics: ReadonlyArray<TrackHarmonic>,
	gentleSpeed: boolean,
): boolean {
	if(!car.isGrounded) {
		return false
	}
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, car.worldX)
	const terrainVelocityY = Math.min(0, car.velocityX * Math.tan(slopeAngle))
	car.isGrounded = false
	car.velocityY = terrainVelocityY + HOP_IMPULSE_PIXELS_PER_SECOND * speedScale
	car.wheeliePitchRadians = 0
	car.wheeliePitchVelocity = 0
	return true
}
