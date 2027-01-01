import {
	CAR_WHEEL_RADIUS_PIXELS,
	GENTLE_SPEED_SCALE,
	GRAVITY_PIXELS_PER_SECOND_SQ,
	HOP_IMPULSE_PIXELS_PER_SECOND,
} from '../constant/physics'
import {resolveVehicleDefinition} from '../constant/vehicles'
import type {VehicleState, VehicleType} from '../types'
import {evaluateTerrainSlopeAngle, type TrackHarmonic} from './track'

const UPSIDE_DOWN_PITCH_THRESHOLD_RADIANS = Math.PI * 0.55
const RIGHTING_FLIP_IMPULSE_SCALE = 1.28
const FULL_TURN_RADIANS = Math.PI * 2

export function isVehicleUpsideDown(vehicle: VehicleState): boolean {
	return (
		vehicle.isGrounded &&
		!vehicle.isRightingFlip &&
		vehicle.wheeliePitchRadians > UPSIDE_DOWN_PITCH_THRESHOLD_RADIANS
	)
}

export interface WheelieStepParameters {
	readonly vehicle: VehicleState
	readonly vehicleType: VehicleType
	readonly slopeAngle: number
	readonly isDrivingForwardOnGround: boolean
	readonly surgeRatio: number
	readonly realizedForwardAcceleration: number
	readonly baseAcceleration: number
	readonly deltaSeconds: number
}

/**
 * Advances wheelie pitch angular velocity, launch/uphill wheelie lift,
 * airborne levelling, and anti-clockwise self-righting flip rotation.
 */
export function stepVehicleWheeliePitch(parameters: WheelieStepParameters): void {
	const {
		vehicle,
		vehicleType,
		slopeAngle,
		isDrivingForwardOnGround,
		surgeRatio,
		realizedForwardAcceleration,
		baseAcceleration,
		deltaSeconds,
	} = parameters

	const vehicleConfig = resolveVehicleDefinition(vehicleType)
	const wheeliePhysics = vehicleConfig.wheelie
	if(!wheeliePhysics) {
		vehicle.wheeliePitchRadians = 0
		vehicle.wheeliePitchVelocity = 0
		vehicle.isRightingFlip = false
		vehicle.rightingFlipAngularSpeed = 0
		vehicle.rightingFlipRemainingRadians = 0
		return
	}

	if(vehicle.isRightingFlip) {
		vehicle.wheeliePitchVelocity = 0
		const stepRadians = Math.min(
			vehicle.rightingFlipRemainingRadians,
			vehicle.rightingFlipAngularSpeed * deltaSeconds,
		)
		vehicle.rightingFlipRemainingRadians -= stepRadians
		vehicle.wheeliePitchRadians =
			vehicle.rightingFlipRemainingRadians > 0
				? (vehicle.wheeliePitchRadians + stepRadians) % FULL_TURN_RADIANS
				: 0
		return
	}

	const wheelRadiusLeverage = vehicleConfig.wheelRadiusPixels / CAR_WHEEL_RADIUS_PIXELS
	const uphillFactor = slopeAngle < 0 ? 1 + Math.min(1.6, -slopeAngle * 4) : 1
	const isSurgeActive = isDrivingForwardOnGround && surgeRatio > 0
	const isSteepUphillDrive =
		isDrivingForwardOnGround && slopeAngle < -wheeliePhysics.steepSlopeRadians

	if(isSurgeActive || isSteepUphillDrive) {
		const accelerationRatio = Math.min(
			1.8,
			realizedForwardAcceleration / Math.max(1, baseAcceleration),
		)
		const surgeTorque = isSurgeActive
			? wheeliePhysics.launchTorqueRate * surgeRatio * Math.max(0.45, accelerationRatio) * uphillFactor
			: 0
		const uphillTorque = isSteepUphillDrive
			? wheeliePhysics.torqueRate *
			Math.min(2.5, 0.8 + (-slopeAngle - wheeliePhysics.steepSlopeRadians) * 5)
			: 0
		vehicle.wheeliePitchVelocity +=
			(surgeTorque + uphillTorque) * wheelRadiusLeverage * deltaSeconds
	} else if(vehicle.wheeliePitchRadians > Math.PI * 0.52) {
		vehicle.wheeliePitchVelocity +=
			(wheeliePhysics.tippedBackRestRadians - vehicle.wheeliePitchRadians) * 10 * deltaSeconds
	} else if(!vehicle.isGrounded) {
		const apexProgress = Math.min(1, Math.max(0, (vehicle.velocityY + 220) / 520))
		const airborneRestoreRate = wheeliePhysics.restoreStiffness * 0.35 * apexProgress
		vehicle.wheeliePitchVelocity -=
			vehicle.wheeliePitchRadians * airborneRestoreRate * deltaSeconds
	} else {
		vehicle.wheeliePitchVelocity -=
			vehicle.wheeliePitchRadians * wheeliePhysics.restoreStiffness * deltaSeconds
	}

	vehicle.wheeliePitchVelocity *= Math.max(0, 1 - deltaSeconds * 5.5)
	vehicle.wheeliePitchRadians = Math.max(
		0,
		Math.min(
			wheeliePhysics.maximumPitchRadians,
			vehicle.wheeliePitchRadians + vehicle.wheeliePitchVelocity * deltaSeconds,
		),
	)
}

/**
 * Launches an upside-down grounded vehicle into the air with a whimsical self-righting spin
 * so it lands upright on its wheels.
 */
export function launchRightingFlip(
	vehicle: VehicleState,
	harmonics: ReadonlyArray<TrackHarmonic>,
	gentleSpeed: boolean,
): boolean {
	if(!isVehicleUpsideDown(vehicle)) {
		return false
	}
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, vehicle.worldX)
	const terrainVelocityY = Math.min(0, vehicle.velocityX * Math.tan(slopeAngle))
	const upwardImpulse =
		HOP_IMPULSE_PIXELS_PER_SECOND * RIGHTING_FLIP_IMPULSE_SCALE * speedScale
	const extraFlipCount = Math.random() >= 0.5 ? 2 : 1
	const totalAntiClockwiseRotation =
		FULL_TURN_RADIANS -
		(vehicle.wheeliePitchRadians % FULL_TURN_RADIANS) +
		extraFlipCount * FULL_TURN_RADIANS
	const estimatedAirtimeSeconds = Math.max(
		0.55,
		((2 * Math.abs(upwardImpulse)) / (GRAVITY_PIXELS_PER_SECOND_SQ * speedScale)) * 0.94,
	)

	vehicle.isGrounded = false
	vehicle.isRightingFlip = true
	vehicle.velocityY = terrainVelocityY + upwardImpulse
	vehicle.wheeliePitchVelocity = 0
	vehicle.rightingFlipRemainingRadians = totalAntiClockwiseRotation
	vehicle.rightingFlipAngularSpeed = totalAntiClockwiseRotation / estimatedAirtimeSeconds

	return true
}
