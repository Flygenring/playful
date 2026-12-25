import {describe, expect, it} from 'vitest'
import {
	STAR_ARC_CLUSTER_INTERVAL,
	STAR_GROUND_CLEARANCE_PIXELS,
	STAR_SINGLE_COUNT,
	STAR_TRAIL_COUNT,
	STARS_PER_LEVEL_MULTIPLIER,
	TRACK_BASE_GROUND_Y,
} from '../constant/physics'
import {
	buildVisibleTerrainPath,
	computeLevelStarQuota,
	createStarCluster,
	createTrackHarmonics,
	evaluateTerrainHeight,
	evaluateTerrainSlopeAngle,
} from './track'

describe('Star Racer track engine', () => {
	it('computes level star quotas and generates deterministic harmonics from a seed', () => {
		expect(computeLevelStarQuota(1)).toBe(STARS_PER_LEVEL_MULTIPLIER)
		expect(computeLevelStarQuota(3)).toBe(3 * STARS_PER_LEVEL_MULTIPLIER)

		const firstHarmonics = createTrackHarmonics(508)
		const secondHarmonics = createTrackHarmonics(508)
		expect(firstHarmonics).toEqual(secondHarmonics)
		expect(evaluateTerrainHeight(firstHarmonics, 250)).toBe(
			evaluateTerrainHeight(secondHarmonics, 250),
		)
	})

	it('evaluates matching terrain slope angles and builds closed SVG terrain paths', () => {
		const harmonics = createTrackHarmonics(509)
		const heightBefore = evaluateTerrainHeight(harmonics, 399)
		const heightAfter = evaluateTerrainHeight(harmonics, 401)
		const expectedAngle = Math.atan((heightAfter - heightBefore) / 2)

		expect(evaluateTerrainSlopeAngle(harmonics, 400)).toBeCloseTo(expectedAngle, 3)

		const pathData = buildVisibleTerrainPath(harmonics, 120)
		expect(pathData.startsWith('M ')).toBe(true)
		expect(pathData.endsWith(' Z')).toBe(true)
	})

	it('spawns single ground stars by default and elevated 3-star jump arcs periodically or when forced', () => {
		const harmonics = Array.of({amplitude: 0, frequency: 0.01, phase: 0})

		const groundCluster = createStarCluster(harmonics, 500, 0, 1)
		expect(groundCluster.stars).toHaveLength(STAR_SINGLE_COUNT)
		expect(groundCluster.nextId).toBe(1 + STAR_SINGLE_COUNT)
		for(const star of groundCluster.stars) {
			expect(star.isBonusArc).toBe(false)
			expect(star.worldY).toBeCloseTo(TRACK_BASE_GROUND_Y - STAR_GROUND_CLEARANCE_PIXELS, 5)
		}

		const arcCluster = createStarCluster(harmonics, 900, STAR_ARC_CLUSTER_INTERVAL, groundCluster.nextId,)
		expect(arcCluster.stars).toHaveLength(STAR_TRAIL_COUNT)
		expect(arcCluster.stars.every((star) => star.isBonusArc)).toBe(true)
		const middleArcStar = arcCluster.stars.at(1)!
		expect(middleArcStar.worldY).toBeLessThan(TRACK_BASE_GROUND_Y - STAR_GROUND_CLEARANCE_PIXELS)
	})
})
