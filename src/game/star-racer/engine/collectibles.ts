import {
	CAR_COLLISION_CENTER_OFFSET_Y,
	CAR_COLLISION_RADIUS_PIXELS,
} from '../constant/physics'
import type {StarCollectible, VehicleState} from '../types'

const STAR_BOB_SPEED_RADIANS_PER_SECOND = 3.4

/**
 * Advances star bobbing animations and marks any stars touched by the vehicle
 * as collected, returning the number of newly collected stars this frame.
 */
export function stepStarCollectibles(
	stars: Array<StarCollectible>,
	vehicle: VehicleState,
	deltaSeconds: number,
): number {
	const vehicleCenterY = vehicle.worldY - CAR_COLLISION_CENTER_OFFSET_Y
	let newlyCollectedCount = 0

	for(const star of stars) {
		if(star.collected) {
			continue
		}
		star.bobPhase += deltaSeconds * STAR_BOB_SPEED_RADIANS_PER_SECOND
		const distance = Math.hypot(vehicle.worldX - star.worldX, vehicleCenterY - star.worldY)
		if(distance <= CAR_COLLISION_RADIUS_PIXELS + star.radius) {
			star.collected = true
			newlyCollectedCount += 1
		}
	}

	return newlyCollectedCount
}
