import {
	GENTLE_SPEED_SCALE,
	GRAVITY_PIXELS_PER_SECOND_SQ,
	OBSTACLE_BIG_BUMP_ASSIST_COOLDOWN_SECONDS,
	OBSTACLE_BIG_BUMP_ASSIST_IMPULSE,
	OBSTACLE_MAX_GROUND_SLOPE_RADIANS,
	OBSTACLE_SMALL_DRAG_DECELERATION,
	OBSTACLE_SMALL_PUSH_TRANSFER,
	OBSTACLE_SMALL_VEHICLE_DAMPING,
	OBSTACLE_VEHICLE_HALF_SPAN_PIXELS,
	STAR_GROUND_CLEARANCE_PIXELS,
	STAR_TRAIL_COUNT,
	STAR_TRAIL_STEP_PIXELS,
} from '../constant/physics'
import {VEHICLE_OBSTACLE_THEMES} from '../constant/obstacles'
import type {ObstacleSize, RacerCarState, RacerVehicleType, TrackObstacle} from '../types'
import {evaluateTerrainHeight, evaluateTerrainSlopeAngle, type TrackHarmonic} from './track'

export interface ObstacleClusterSpawnResult {
	readonly obstacle: TrackObstacle | null
	readonly nextId: number
	readonly shouldElevateStars: boolean
}

export interface ObstacleSimulationParameters {
	readonly obstacles: Array<TrackObstacle>
	readonly car: RacerCarState
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly gentleSpeed: boolean
	readonly deltaSeconds: number
	readonly onObstaclePushed: () => void
	readonly onMoundBumped: () => void
}

/**
 * Evaluates the bell-curve surface height of a big obstacle (`haystack` or `tyre-mound`)
 * at `worldX`, returning `null` outside its horizontal span.
 */
export function evaluateBigObstacleSurfaceY(
	obstacle: TrackObstacle,
	worldX: number,
): number | null {
	const halfWidth = obstacle.widthPixels * 0.5
	const normalizedOffset = (worldX - obstacle.worldX) / halfWidth
	if(Math.abs(normalizedOffset) > 1) {
		return null
	}
	const bellLift = obstacle.heightPixels * Math.cos(normalizedOffset * Math.PI * 0.5)
	return obstacle.worldY - bellLift
}

/**
 * Evaluates the bell tangent slope angle in radians for a big obstacle at `worldX`.
 */
export function evaluateBigObstacleSlopeAngle(
	obstacle: TrackObstacle,
	worldX: number,
): number {
	const halfWidth = obstacle.widthPixels * 0.5
	const clampedOffset = Math.max(-1, Math.min(1, (worldX - obstacle.worldX) / halfWidth))
	// Derivative of y(x) = baseY - H * cos((pi / 2) * (x - x0) / R)
	const derivativeY =
		((obstacle.heightPixels * Math.PI * 0.5) / halfWidth) *
		Math.sin(clampedOffset * Math.PI * 0.5)
	return obstacle.tiltRadians + Math.atan(derivativeY)
}

/**
 * Spawns either a small pushable obstacle or a big jumpable bell mound aligned with a star cluster,
 * checking terrain slope so big mounds never spawn on overly steep hill crests.
 */
export function createClusterObstacle(
	harmonics: ReadonlyArray<TrackHarmonic>,
	clusterStartWorldX: number,
	clusterIndex: number,
	vehicleType: RacerVehicleType,
	nextObstacleId: number,
): ObstacleClusterSpawnResult {
	const clusterCenterWorldX =
		clusterStartWorldX + ((STAR_TRAIL_COUNT - 1) * STAR_TRAIL_STEP_PIXELS) * 0.5
	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, clusterCenterWorldX)
	const isSlopeGentleEnoughForBig = Math.abs(slopeAngle) <= OBSTACLE_MAX_GROUND_SLOPE_RADIANS
	const prefersBig = clusterIndex % 2 === 1
	const size: ObstacleSize = prefersBig && isSlopeGentleEnoughForBig ? 'big' : 'small'

	const definition = VEHICLE_OBSTACLE_THEMES[vehicleType][size]
	const groundY = evaluateTerrainHeight(harmonics, clusterCenterWorldX)

	return {
		obstacle: {
			id: nextObstacleId,
			kind: definition.kind,
			size,
			widthPixels: definition.widthPixels,
			heightPixels: definition.heightPixels,
			worldX: clusterCenterWorldX,
			worldY: groundY,
			offsetY: 0,
			velocityX: 0,
			velocityY: 0,
			rotationRadians: 0,
			angularVelocity: 0,
			tiltRadians: slopeAngle,
			bumpAssistCooldown: 0,
		},
		nextId: nextObstacleId + 1,
		shouldElevateStars: size === 'big',
	}
}

function stepSmallObstacleInteraction(
	obstacle: TrackObstacle,
	car: RacerCarState,
	harmonics: ReadonlyArray<TrackHarmonic>,
	deltaSeconds: number,
	onObstaclePushed: () => void,
): void {
	const halfCombinedSpan = OBSTACLE_VEHICLE_HALF_SPAN_PIXELS + obstacle.widthPixels * 0.5
	const horizontalDelta = obstacle.worldX - car.worldX
	const verticalClearance = obstacle.worldY + obstacle.offsetY - car.worldY

	if(
		Math.abs(horizontalDelta) < halfCombinedSpan &&
		verticalClearance < obstacle.heightPixels * 0.85
	) {
		const pushDirection = horizontalDelta >= 0 ? 1 : -1
		const overlap = halfCombinedSpan - Math.abs(horizontalDelta)
		obstacle.worldX = Math.max(0, obstacle.worldX + pushDirection * overlap)

		const impactSpeed = Math.max(Math.abs(car.velocityX), 150)
		const transferredVelocity = pushDirection * impactSpeed * OBSTACLE_SMALL_PUSH_TRANSFER
		if(Math.abs(transferredVelocity) > Math.abs(obstacle.velocityX)) {
			obstacle.velocityX = transferredVelocity
			obstacle.velocityY = -Math.min(280, 145 + impactSpeed * 0.22)
			obstacle.angularVelocity = pushDirection * Math.min(8.5, impactSpeed / 55)
			car.velocityX *= OBSTACLE_SMALL_VEHICLE_DAMPING
			onObstaclePushed()
		}
	}

	if(Math.abs(obstacle.velocityX) > 0.5) {
		obstacle.worldX = Math.max(0, obstacle.worldX + obstacle.velocityX * deltaSeconds)
		obstacle.rotationRadians += obstacle.angularVelocity * deltaSeconds
		const drag = OBSTACLE_SMALL_DRAG_DECELERATION * deltaSeconds
		if(Math.abs(obstacle.velocityX) <= drag) {
			obstacle.velocityX = 0
			obstacle.angularVelocity = 0
		} else {
			obstacle.velocityX -= Math.sign(obstacle.velocityX) * drag
			obstacle.angularVelocity *= Math.max(0, 1 - deltaSeconds * 4)
		}
	}

	// Keep rolling/tumbled obstacles riding on top of the ground without dipping beneath the surface
	if(obstacle.offsetY < 0 || obstacle.velocityY !== 0) {
		obstacle.velocityY += GRAVITY_PIXELS_PER_SECOND_SQ * deltaSeconds
		obstacle.offsetY += obstacle.velocityY * deltaSeconds
		if(obstacle.offsetY >= 0) {
			obstacle.offsetY = 0
			if(obstacle.velocityY > 130) {
				obstacle.velocityY = -obstacle.velocityY * 0.36
			} else {
				obstacle.velocityY = 0
			}
		}
	}

	const cornerLift = Math.abs(Math.sin(obstacle.rotationRadians)) * (obstacle.widthPixels * 0.22)
	obstacle.worldY = evaluateTerrainHeight(harmonics, obstacle.worldX) - cornerLift
	obstacle.tiltRadians = evaluateTerrainSlopeAngle(harmonics, obstacle.worldX)
}

function stepBigObstacleInteraction(
	obstacle: TrackObstacle,
	car: RacerCarState,
	gentleSpeed: boolean,
	deltaSeconds: number,
	onMoundBumped: () => void,
): void {
	if(obstacle.bumpAssistCooldown > 0) {
		obstacle.bumpAssistCooldown = Math.max(0, obstacle.bumpAssistCooldown - deltaSeconds)
	}

	const halfWidth = obstacle.widthPixels * 0.5
	const bumperContactHalfSpan = halfWidth + OBSTACLE_VEHICLE_HALF_SPAN_PIXELS * 0.55
	const horizontalDelta = car.worldX - obstacle.worldX
	if(Math.abs(horizontalDelta) > bumperContactHalfSpan) {
		return
	}

	const surfaceY = evaluateBigObstacleSurfaceY(obstacle, car.worldX) ?? obstacle.worldY
	const previousFrameY = car.worldY - car.velocityY * deltaSeconds
	const isLandingOrRidingOnTop =
		Math.abs(horizontalDelta) <= halfWidth + 6 &&
		previousFrameY <= surfaceY + 12 &&
		car.worldY >= surfaceY

	// Vehicle landed on or is riding down the bell curve: follow the dome slope smoothly
	if(isLandingOrRidingOnTop) {
		car.worldY = surfaceY
		car.isGrounded = true
		car.velocityY = Math.max(0, car.velocityY)
		const domeSlope = evaluateBigObstacleSlopeAngle(obstacle, car.worldX)
		car.tiltRadians += (domeSlope - car.tiltRadians) * Math.min(1, deltaSeconds * 16)
		car.velocityX += Math.sin(domeSlope) * GRAVITY_PIXELS_PER_SECOND_SQ * 0.42 * deltaSeconds
		return
	}

	// Vehicle is on the ground hitting the steep front/back wall: block direct climb and offer bump assist
	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	const wallTopClearanceY = obstacle.worldY - obstacle.heightPixels * 0.78
	if(car.worldY > wallTopClearanceY) {
		const approachSide = horizontalDelta <= 0 ? -1 : 1
		car.worldX = Math.max(0, obstacle.worldX + approachSide * (bumperContactHalfSpan + 2))
		car.velocityX = -approachSide * 85 * speedScale

		if(car.isGrounded && obstacle.bumpAssistCooldown === 0) {
			car.isGrounded = false
			car.velocityY = OBSTACLE_BIG_BUMP_ASSIST_IMPULSE * speedScale
			obstacle.bumpAssistCooldown = OBSTACLE_BIG_BUMP_ASSIST_COOLDOWN_SECONDS
			onMoundBumped()
		}
	}
}

/**
 * Advances all active track obstacles, handling pushable cones/bales and
 * traversable haystacks/tyre mounds.
 */
export function stepTrackObstacles(parameters: ObstacleSimulationParameters): void {
	const {
		obstacles,
		car,
		harmonics,
		gentleSpeed,
		deltaSeconds,
		onObstaclePushed,
		onMoundBumped,
	} = parameters

	for(const obstacle of obstacles) {
		if(obstacle.size === 'small') {
			stepSmallObstacleInteraction(obstacle, car, harmonics, deltaSeconds, onObstaclePushed)
		} else {
			stepBigObstacleInteraction(obstacle, car, gentleSpeed, deltaSeconds, onMoundBumped)
		}
	}
}

/**
 * Computes the minimum safe Y coordinate for a star above any overlapping big obstacle.
 */
export function resolveObstacleClearedStarY(
	obstacles: ReadonlyArray<TrackObstacle>,
	worldX: number,
	defaultStarY: number,
): number {
	let adjustedY = defaultStarY
	for(const obstacle of obstacles) {
		if(obstacle.size !== 'big') {
			continue
		}
		const surfaceY = evaluateBigObstacleSurfaceY(obstacle, worldX)
		if(surfaceY !== null) {
			adjustedY = Math.min(adjustedY, surfaceY - STAR_GROUND_CLEARANCE_PIXELS)
		}
	}
	return adjustedY
}
