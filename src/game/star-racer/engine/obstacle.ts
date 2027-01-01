import {
	GENTLE_SPEED_SCALE,
	GRAVITY_PIXELS_PER_SECOND_SQ,
	OBSTACLE_BIG_BUMP_ASSIST_COOLDOWN_SECONDS,
	OBSTACLE_BIG_BUMP_ASSIST_IMPULSE,
	OBSTACLE_BIG_INTERVAL,
	OBSTACLE_MAX_GROUND_SLOPE_RADIANS,
	OBSTACLE_SMALL_DRAG_DECELERATION,
	OBSTACLE_SMALL_MAX_HITS,
	OBSTACLE_SMALL_PUSH_TRANSFER,
	OBSTACLE_SMALL_VEHICLE_DAMPING,
	OBSTACLE_VEHICLE_HALF_SPAN_PIXELS,
	STAR_TRAIL_COUNT,
	STAR_TRAIL_STEP_PIXELS,
} from '../constant/physics'
import {VEHICLE_OBSTACLE_THEMES} from '../constant/obstacles'
import type {ObstacleSize, TrackObstacle, VehicleState, VehicleType} from '../types'
import {
	clampSmallObstacleAgainstBigMounds,
	evaluateBigObstacleSlopeAngle,
	evaluateBigObstacleSurfaceY,
	resolveObstacleClearedStarY,
} from './obstacleGeometry'
import {evaluateTerrainHeight, evaluateTerrainSlopeAngle, type TrackHarmonic} from './track'

export {evaluateBigObstacleSlopeAngle, evaluateBigObstacleSurfaceY, resolveObstacleClearedStarY}

export interface ObstacleClusterSpawnResult {
	readonly obstacle: TrackObstacle | null
	readonly nextId: number
	readonly shouldElevateStars: boolean
}

export interface ObstacleSimulationParameters {
	readonly obstacles: Array<TrackObstacle>
	readonly vehicle: VehicleState
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly gentleSpeed: boolean
	readonly deltaSeconds: number
	readonly onObstaclePushed: () => void
	readonly onMoundBumped: () => void
}

const SMALL_HIT_DEBOUNCE_SECONDS = 0.24
const SMALL_FADE_RATE_PER_SECOND = 2.6

/**
 * Spawns either a small pushable obstacle or a big jumpable bell mound at `anchorWorldX`,
 * checking terrain slope so big mounds never spawn on overly steep hill crests.
 */
export function createClusterObstacle(
	harmonics: ReadonlyArray<TrackHarmonic>,
	anchorWorldX: number,
	obstacleIndex: number,
	vehicleType: VehicleType,
	nextObstacleId: number,
): ObstacleClusterSpawnResult {
	const prefersBig = obstacleIndex > 0 && obstacleIndex % OBSTACLE_BIG_INTERVAL === 1
	const provisionalArcCenterX = anchorWorldX + ((STAR_TRAIL_COUNT - 1) * STAR_TRAIL_STEP_PIXELS) * 0.5
	const provisionalSlope = evaluateTerrainSlopeAngle(harmonics, provisionalArcCenterX)
	const isSlopeGentleEnoughForBig = Math.abs(provisionalSlope) <= OBSTACLE_MAX_GROUND_SLOPE_RADIANS
	const size: ObstacleSize = prefersBig && isSlopeGentleEnoughForBig ? 'big' : 'small'

	const obstacleWorldX = size === 'big' ? provisionalArcCenterX : anchorWorldX
	const slopeAngle = evaluateTerrainSlopeAngle(harmonics, obstacleWorldX)
	const definition = VEHICLE_OBSTACLE_THEMES[vehicleType][size]
	const groundY = evaluateTerrainHeight(harmonics, obstacleWorldX)

	return {
		obstacle: {
			id: nextObstacleId,
			kind: definition.kind,
			size,
			widthPixels: definition.widthPixels,
			heightPixels: definition.heightPixels,
			worldX: obstacleWorldX,
			worldY: groundY,
			offsetY: 0,
			velocityX: 0,
			velocityY: 0,
			rotationRadians: 0,
			angularVelocity: 0,
			tiltRadians: slopeAngle,
			bumpAssistCooldown: 0,
			hitCount: 0,
			opacity: 1,
		},
		nextId: nextObstacleId + 1,
		shouldElevateStars: size === 'big',
	}
}

function stepSmallObstacleInteraction(
	obstacle: TrackObstacle,
	vehicle: VehicleState,
	harmonics: ReadonlyArray<TrackHarmonic>,
	bigObstacles: ReadonlyArray<TrackObstacle>,
	deltaSeconds: number,
	onObstaclePushed: () => void,
): void {
	if(obstacle.bumpAssistCooldown > 0) {
		obstacle.bumpAssistCooldown = Math.max(0, obstacle.bumpAssistCooldown - deltaSeconds)
	}

	const isDisintegrating = obstacle.hitCount >= OBSTACLE_SMALL_MAX_HITS
	if(isDisintegrating) {
		obstacle.opacity = Math.max(0, obstacle.opacity - SMALL_FADE_RATE_PER_SECOND * deltaSeconds)
	}

	const halfCombinedSpan = OBSTACLE_VEHICLE_HALF_SPAN_PIXELS + obstacle.widthPixels * 0.5
	const horizontalDelta = obstacle.worldX - vehicle.worldX
	const verticalClearance = obstacle.worldY + obstacle.offsetY - vehicle.worldY

	if(
		!isDisintegrating &&
		Math.abs(horizontalDelta) < halfCombinedSpan &&
		verticalClearance < obstacle.heightPixels * 0.85
	) {
		const pushDirection = horizontalDelta >= 0 ? 1 : -1
		const overlap = halfCombinedSpan - Math.abs(horizontalDelta)
		obstacle.worldX = Math.max(0, obstacle.worldX + pushDirection * overlap)

		const impactSpeed = Math.max(Math.abs(vehicle.velocityX), 180)
		const transferredVelocity = pushDirection * impactSpeed * OBSTACLE_SMALL_PUSH_TRANSFER
		if(obstacle.bumpAssistCooldown === 0 || Math.abs(transferredVelocity) > Math.abs(obstacle.velocityX)) {
			obstacle.velocityX = transferredVelocity
			obstacle.velocityY = -Math.min(460, 265 + impactSpeed * 0.36)
			obstacle.angularVelocity = pushDirection * Math.min(10.5, impactSpeed / 45)
			vehicle.velocityX *= OBSTACLE_SMALL_VEHICLE_DAMPING

			if(obstacle.bumpAssistCooldown === 0) {
				obstacle.hitCount += 1
				obstacle.bumpAssistCooldown = SMALL_HIT_DEBOUNCE_SECONDS
				onObstaclePushed()
			}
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
			obstacle.angularVelocity *= Math.max(0, 1 - deltaSeconds * 4.5)
		}
	}

	clampSmallObstacleAgainstBigMounds(obstacle, bigObstacles)

	if(obstacle.offsetY < 0 || obstacle.velocityY !== 0) {
		obstacle.velocityY += GRAVITY_PIXELS_PER_SECOND_SQ * deltaSeconds
		obstacle.offsetY += obstacle.velocityY * deltaSeconds
		if(obstacle.offsetY >= 0) {
			obstacle.offsetY = 0
			obstacle.velocityY = obstacle.velocityY > 140 ? -obstacle.velocityY * 0.32 : 0
		}
	}

	const cornerLift = Math.abs(Math.sin(obstacle.rotationRadians)) * (obstacle.widthPixels * 0.22)
	obstacle.worldY = evaluateTerrainHeight(harmonics, obstacle.worldX) - cornerLift
	obstacle.tiltRadians = evaluateTerrainSlopeAngle(harmonics, obstacle.worldX)
}

function stepBigObstacleInteraction(
	obstacle: TrackObstacle,
	vehicle: VehicleState,
	gentleSpeed: boolean,
	deltaSeconds: number,
	onMoundBumped: () => void,
): void {
	if(obstacle.bumpAssistCooldown > 0) {
		obstacle.bumpAssistCooldown = Math.max(0, obstacle.bumpAssistCooldown - deltaSeconds)
	}

	const halfWidth = obstacle.widthPixels * 0.5
	const bumperContactHalfSpan = halfWidth + OBSTACLE_VEHICLE_HALF_SPAN_PIXELS * 0.55
	const horizontalDelta = vehicle.worldX - obstacle.worldX
	if(Math.abs(horizontalDelta) > bumperContactHalfSpan) {
		return
	}

	const surfaceY = evaluateBigObstacleSurfaceY(obstacle, vehicle.worldX) ?? obstacle.worldY
	const previousFrameY = vehicle.worldY - vehicle.velocityY * deltaSeconds
	const isLandingOrRidingOnTop =
		Math.abs(horizontalDelta) <= halfWidth + 6 &&
		previousFrameY <= surfaceY + 12 &&
		vehicle.worldY >= surfaceY

	if(isLandingOrRidingOnTop) {
		vehicle.worldY = surfaceY
		vehicle.isGrounded = true
		vehicle.velocityY = Math.max(0, vehicle.velocityY)
		const domeSlope = evaluateBigObstacleSlopeAngle(obstacle, vehicle.worldX)
		vehicle.tiltRadians += (domeSlope - vehicle.tiltRadians) * Math.min(1, deltaSeconds * 16)
		vehicle.velocityX += Math.sin(domeSlope) * GRAVITY_PIXELS_PER_SECOND_SQ * 0.42 * deltaSeconds
		return
	}

	const speedScale = gentleSpeed ? GENTLE_SPEED_SCALE : 1
	if(vehicle.worldY > obstacle.worldY - obstacle.heightPixels * 0.78) {
		const approachSide = horizontalDelta <= 0 ? -1 : 1
		vehicle.worldX = Math.max(0, obstacle.worldX + approachSide * (bumperContactHalfSpan + 2))
		vehicle.velocityX = -approachSide * 85 * speedScale

		if(vehicle.isGrounded && obstacle.bumpAssistCooldown === 0) {
			vehicle.isGrounded = false
			vehicle.velocityY = OBSTACLE_BIG_BUMP_ASSIST_IMPULSE * speedScale
			obstacle.bumpAssistCooldown = OBSTACLE_BIG_BUMP_ASSIST_COOLDOWN_SECONDS
			onMoundBumped()
		}
	}
}

/**
 * Advances all active track obstacles, handling pushable cones/bales (with hit disintegration
 * and mound collision bounds) and traversable haystacks/tyre mounds.
 */
export function stepTrackObstacles(parameters: ObstacleSimulationParameters): void {
	const {
		obstacles,
		vehicle,
		harmonics,
		gentleSpeed,
		deltaSeconds,
		onObstaclePushed,
		onMoundBumped,
	} = parameters
	const bigObstacles = obstacles.filter((item) => item.size === 'big')

	for(const obstacle of obstacles) {
		if(obstacle.size === 'small') {
			stepSmallObstacleInteraction(
				obstacle,
				vehicle,
				harmonics,
				bigObstacles,
				deltaSeconds,
				onObstaclePushed,
			)
		} else {
			stepBigObstacleInteraction(obstacle, vehicle, gentleSpeed, deltaSeconds, onMoundBumped)
		}
	}

	for(let index = obstacles.length - 1; index >= 0; index -= 1) {
		const obstacle = obstacles.at(index)
		if(obstacle && obstacle.opacity <= 0) {
			obstacles.splice(index, 1)
		}
	}
}
