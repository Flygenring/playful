import {
	OBSTACLE_BIG_ARC_INTERVAL,
	OBSTACLE_DESPAWN_BEHIND_PIXELS,
	OBSTACLE_SMALL_MAX_ACTIVE,
	OBSTACLE_SPAWN_SPACING_PIXELS,
	STAR_CLUSTER_SPACING_PIXELS,
	STAR_DESPAWN_BEHIND_PIXELS,
	STAR_SPAWN_AHEAD_PIXELS,
	STAR_TRAIL_COUNT,
	STAR_TRAIL_STEP_PIXELS,
} from '../constant/physics'
import type {StarCollectible, TrackObstacle, VehicleType} from '../types'
import {createClusterObstacle, resolveObstacleClearedStarY} from './obstacle'
import {createStarCluster, type TrackHarmonic} from './track'

export interface TrackSpawnCursor {
	nextStarId: number
	nextObstacleId: number
	nextObstacleIndex: number
	nextObstacleWorldX: number
	spawnedBigObstacleCount: number
	nextClusterIndex: number
	nextClusterWorldX: number
}

export interface TrackPopulationParameters {
	readonly cursor: TrackSpawnCursor
	readonly harmonics: ReadonlyArray<TrackHarmonic>
	readonly stars: Array<StarCollectible>
	readonly obstacles: Array<TrackObstacle>
	readonly vehicleWorldX: number
	readonly vehicleType: VehicleType
	readonly showObstacles: boolean
}

export function createInitialSpawnCursor(startWorldX: number): TrackSpawnCursor {
	return {
		nextStarId: 1,
		nextObstacleId: 1,
		nextObstacleIndex: 0,
		nextObstacleWorldX: startWorldX + 640,
		spawnedBigObstacleCount: 0,
		nextClusterIndex: 0,
		nextClusterWorldX: startWorldX + 420,
	}
}

/**
 * Spawns ahead obstacles (with elevated jump-arc stars over big mounds),
 * regular ground/arc star clusters, and prunes collected or off-screen entities behind the camera.
 */
export function populateAheadTrackEntities(parameters: TrackPopulationParameters): void {
	const {
		cursor,
		harmonics,
		stars,
		obstacles,
		vehicleWorldX,
		vehicleType,
		showObstacles,
	} = parameters

	if(showObstacles) {
		while(cursor.nextObstacleWorldX < vehicleWorldX + STAR_SPAWN_AHEAD_PIXELS) {
			const obstacleIndex = cursor.nextObstacleIndex++
			const obstacleResult = createClusterObstacle(
				harmonics,
				cursor.nextObstacleWorldX,
				obstacleIndex,
				vehicleType,
				cursor.nextObstacleId,
			)
			cursor.nextObstacleId = obstacleResult.nextId

			if(obstacleResult.obstacle) {
				const activeSmallCount = obstacles.filter((item) => item.size === 'small').length
				if(
					obstacleResult.obstacle.size === 'big' ||
					activeSmallCount < OBSTACLE_SMALL_MAX_ACTIVE
				) {
					obstacles.push(obstacleResult.obstacle)
				}

				if(obstacleResult.shouldElevateStars) {
					cursor.spawnedBigObstacleCount += 1
					const shouldSpawnArcOverMound =
						cursor.spawnedBigObstacleCount % OBSTACLE_BIG_ARC_INTERVAL === 1
					if(shouldSpawnArcOverMound) {
						const arcSpan = (STAR_TRAIL_COUNT - 1) * STAR_TRAIL_STEP_PIXELS
						const arcStartX = obstacleResult.obstacle.worldX - arcSpan * 0.5
						const arcSpawned = createStarCluster(
							harmonics,
							arcStartX,
							obstacleIndex,
							cursor.nextStarId,
							true,
						)
						const clearedArcStars = arcSpawned.stars.map((star) => ({
							...star,
							worldY: resolveObstacleClearedStarY(obstacles, star.worldX, star.worldY),
						}))
						stars.push(...clearedArcStars)
						cursor.nextStarId = arcSpawned.nextId
					}
				}
			}

			cursor.nextObstacleWorldX += OBSTACLE_SPAWN_SPACING_PIXELS
		}
	}

	while(cursor.nextClusterWorldX < vehicleWorldX + STAR_SPAWN_AHEAD_PIXELS) {
		const clusterIndex = cursor.nextClusterIndex++
		const overlapsBigObstacleArc = obstacles.some(
			(obstacle) =>
				obstacle.size === 'big' &&
				Math.abs(obstacle.worldX - cursor.nextClusterWorldX) < STAR_CLUSTER_SPACING_PIXELS * 0.85,
		)
		if(overlapsBigObstacleArc) {
			cursor.nextClusterWorldX += STAR_CLUSTER_SPACING_PIXELS
			continue
		}

		const spawned = createStarCluster(
			harmonics,
			cursor.nextClusterWorldX,
			clusterIndex,
			cursor.nextStarId,
		)
		const clearedStars = spawned.stars.map((star) => ({
			...star,
			worldY: resolveObstacleClearedStarY(obstacles, star.worldX, star.worldY),
		}))
		stars.push(...clearedStars)
		cursor.nextClusterWorldX = spawned.nextWorldX
		cursor.nextStarId = spawned.nextId
	}

	prunePassedTrackEntities(stars, obstacles, vehicleWorldX)
}

export function prunePassedTrackEntities(
	stars: Array<StarCollectible>,
	obstacles: Array<TrackObstacle>,
	vehicleWorldX: number,
): void {
	const minimumRetainedStarX = vehicleWorldX - STAR_DESPAWN_BEHIND_PIXELS
	for(let index = stars.length - 1; index >= 0; index -= 1) {
		const item = stars.at(index)
		if(!item || item.collected || item.worldX < minimumRetainedStarX) {
			stars.splice(index, 1)
		}
	}

	const minimumRetainedObstacleX = vehicleWorldX - OBSTACLE_DESPAWN_BEHIND_PIXELS
	for(let index = obstacles.length - 1; index >= 0; index -= 1) {
		const obstacle = obstacles.at(index)
		if(!obstacle || obstacle.worldX < minimumRetainedObstacleX) {
			obstacles.splice(index, 1)
		}
	}
}
