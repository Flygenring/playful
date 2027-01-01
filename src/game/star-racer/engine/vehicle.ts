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
import {isVehicleUpsideDown, launchRightingFlip, stepVehicleWheeliePitch} from './wheelie'

export {isVehicleUpsideDown, launchRightingFlip}

export interface VehicleStepParameters {
	readonly vehicle: VehicleState
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly vehicleType: VehicleType
	readonly gentleSpeed: boolean
	readonly isForwardHeld: boolean
	readonly isNewForwardPress: boolean
	readonly isReverseHeld: boolean
	readonly deltaSeconds: number
	readonly onLanded: () => void
}

const LAUNCH_SURGE_DURATION_SECONDS = 0.36
const LAUNCH_SURGE_ACCELERATION_MULTIPLIER = 1.65

/**
 * Advances vehicle horizontal velocity, launch surges on fresh forward presses,
 * hill-following, crest launches, wheelie pitch, and airborne gravity for one simulation frame.
 */
export function stepVehiclePhysics(parameters: VehicleStepParameters): void {
	const {
		vehicle,
		harmonics,
		vehicleType,
		gentleSpeed,
		isForwardHeld,
		isNewForwardPress,
		isReverseHeld,
		deltaSeconds,
		onLanded,
	} = parameters

	const vehicleConfig = resolveVehicleDefinition(vehicleType)
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const maxForwardSpeed =
		FORWARD_MAX_SPEED_PIXELS_PER_SECOND * speedScale * vehicleConfig.maxSpeedMultiplier
	const previousGroundY = vehicle.worldY
	const previousVelocityX = vehicle.velocityX
	const maxReverseSpeed = REVERSE_MAX_SPEED_PIXELS_PER_SECOND * speedScale
	const baseAcceleration =
		ACCELERATION_PIXELS_PER_SECOND_SQ * speedScale * vehicleConfig.accelerationMultiplier
	const deceleration = COAST_DECELERATION_PIXELS_PER_SECOND_SQ * speedScale

	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)
	const slopePull = Math.sin(slopeAngle) * SLOPE_GRAVITY_INFLUENCE * speedScale

	if(isNewForwardPress && isForwardHeld && !isReverseHeld) {
		vehicle.launchSurgeTimer = LAUNCH_SURGE_DURATION_SECONDS
	} else if(!isForwardHeld || isReverseHeld) {
		vehicle.launchSurgeTimer = 0
	} else if(vehicle.launchSurgeTimer > 0) {
		vehicle.launchSurgeTimer = Math.max(0, vehicle.launchSurgeTimer - deltaSeconds)
	}

	const surgeRatio = vehicle.launchSurgeTimer / LAUNCH_SURGE_DURATION_SECONDS
	const surgeBonusMultiplier = 1 + (LAUNCH_SURGE_ACCELERATION_MULTIPLIER - 1) * surgeRatio
	const activeAcceleration = baseAcceleration * surgeBonusMultiplier

	if(isForwardHeld && !isReverseHeld) {
		const effectiveMaxSpeed = maxForwardSpeed * (1 + 0.14 * surgeRatio)
		vehicle.velocityX = Math.min(
			effectiveMaxSpeed,
			vehicle.velocityX + (activeAcceleration + slopePull) * deltaSeconds,
		)
		if(vehicle.velocityX < UPHILL_MINIMUM_ASSIST_SPEED * speedScale) {
			vehicle.velocityX = UPHILL_MINIMUM_ASSIST_SPEED * speedScale
		}
		vehicle.isBoosting = surgeRatio > 0
	} else if(isReverseHeld && !isForwardHeld) {
		vehicle.velocityX = Math.max(maxReverseSpeed, vehicle.velocityX - baseAcceleration * deltaSeconds)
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

	const realizedForwardAcceleration =
		deltaSeconds > 0 ? Math.max(0, (vehicle.velocityX - previousVelocityX) / deltaSeconds) : 0

	vehicle.worldX = Math.max(0, vehicle.worldX + vehicle.velocityX * deltaSeconds)
	vehicle.wheelRotationRadians += (vehicle.velocityX * deltaSeconds) / vehicleConfig.wheelRadiusPixels

	const groundY = evaluateTerrainHeight(harmonics, vehicle.worldX)
	const nextSlopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)

	stepVehicleWheeliePitch({
		vehicle,
		vehicleType,
		slopeAngle,
		isDrivingForwardOnGround: vehicle.isGrounded && isForwardHeld && !isReverseHeld,
		surgeRatio,
		realizedForwardAcceleration,
		baseAcceleration,
		deltaSeconds,
	})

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

		if(vehicle.velocityY < -140) {
			vehicle.tiltRadians *= Math.max(0, 1 - deltaSeconds * 0.6)
		} else if(vehicle.velocityY <= 140) {
			vehicle.tiltRadians += (0 - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 3.8)
		} else {
			const descentRatio = Math.min(1, (vehicle.velocityY - 140) / 420)
			const targetLandingTilt = nextSlopeAngle * 0.65 * descentRatio
			vehicle.tiltRadians += (targetLandingTilt - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 5)
		}

		if(vehicle.worldY >= groundY) {
			vehicle.worldY = groundY
			vehicle.velocityY = 0
			vehicle.isGrounded = true
			if(vehicle.isRightingFlip) {
				vehicle.isRightingFlip = false
				vehicle.wheeliePitchRadians = 0
				vehicle.wheeliePitchVelocity = 0
				vehicle.rightingFlipAngularSpeed = 0
				vehicle.rightingFlipRemainingRadians = 0
			}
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
	vehicle.wheeliePitchVelocity = Math.min(vehicle.wheeliePitchVelocity, 0.8)
	return true
}
