import {describe, expect, it} from 'vitest'
import {OBSTACLE_DESPAWN_BEHIND_PIXELS, STAR_DESPAWN_BEHIND_PIXELS} from '../constant/physics'
import type {StarCollectible, TrackObstacle} from '../types'
import {createInitialSpawnCursor, populateAheadTrackEntities} from './spawner'

const FLAT_HARMONICS = Array.of({amplitude: 0, frequency: 0.01, phase: 0})

describe('Star Racer track spawner', () => {
	it('populates ahead stars and vehicle-themed obstacles when showObstacles is enabled', () => {
		const cursor = createInitialSpawnCursor(0)
		const stars = new Array<StarCollectible>()
		const obstacles = new Array<TrackObstacle>()

		populateAheadTrackEntities({
			cursor,
			harmonics: FLAT_HARMONICS,
			stars,
			obstacles,
			vehicleWorldX: 0,
			vehicleType: 'tractor',
			showObstacles: true,
		})

		expect(stars.length).toBeGreaterThan(0)
		expect(obstacles.length).toBeGreaterThan(0)
		expect(obstacles.some((item) => item.kind === 'hay-bale')).toBe(true)
		expect(obstacles.some((item) => item.kind === 'haystack')).toBe(true)
	})

	it('skips obstacle spawning when showObstacles is false and prunes passed or collected entities', () => {
		const cursor = createInitialSpawnCursor(0)
		const stars = new Array<StarCollectible>()
		const obstacles = new Array<TrackObstacle>()

		populateAheadTrackEntities({
			cursor,
			harmonics: FLAT_HARMONICS,
			stars,
			obstacles,
			vehicleWorldX: 0,
			vehicleType: 'car',
			showObstacles: false,
		})

		expect(obstacles).toHaveLength(0)
		expect(stars.length).toBeGreaterThan(0)

		const firstStar = stars.at(0)!
		firstStar.collected = true

		const farAheadX = firstStar.worldX + STAR_DESPAWN_BEHIND_PIXELS + OBSTACLE_DESPAWN_BEHIND_PIXELS + 500
		populateAheadTrackEntities({
			cursor,
			harmonics: FLAT_HARMONICS,
			stars,
			obstacles,
			vehicleWorldX: farAheadX,
			vehicleType: 'car',
			showObstacles: false,
		})

		expect(stars.some((star) => star.id === firstStar.id)).toBe(false)
	})
})
