import {STAR_GROUND_CLEARANCE_PIXELS} from '../constant/physics'
import type {TrackObstacle} from '../types'

/**
 * Evaluates the bell-curve surface height of a big obstacle (`haystack`, `tyre-mound`, or `dirt-ramp`)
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
	const derivativeY =
		((obstacle.heightPixels * Math.PI * 0.5) / halfWidth) *
		Math.sin(clampedOffset * Math.PI * 0.5)
	return obstacle.tiltRadians + Math.atan(derivativeY)
}

/**
 * Prevents small pushable obstacles from rolling past or overlapping big mounds.
 */
export function clampSmallObstacleAgainstBigMounds(
	obstacle: TrackObstacle,
	bigObstacles: ReadonlyArray<TrackObstacle>,
): void {
	const smallHalfWidth = obstacle.widthPixels * 0.5
	for(const mound of bigObstacles) {
		const combinedHalfWidth = mound.widthPixels * 0.5 + smallHalfWidth + 4
		const deltaX = obstacle.worldX - mound.worldX
		if(Math.abs(deltaX) < combinedHalfWidth) {
			const side = deltaX <= 0 ? -1 : 1
			obstacle.worldX = Math.max(0, mound.worldX + side * combinedHalfWidth)
			if(Math.sign(obstacle.velocityX) === -side) {
				obstacle.velocityX = side * Math.abs(obstacle.velocityX) * 0.35
				obstacle.angularVelocity = -obstacle.angularVelocity * 0.5
			}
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
