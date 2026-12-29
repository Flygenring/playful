import {describe, expect, it} from 'vitest'
import {
	CAR_COLLISION_CENTER_OFFSET_Y,
	STAR_COLLECTIBLE_RADIUS_PIXELS,
	TRACK_BASE_GROUND_Y,
} from '../constant/physics'
import {createVehiclePreviewState} from '../constant/vehicles'
import type {StarCollectible} from '../types'
import {stepStarCollectibles} from './collectibles'

describe('Star Racer collectibles engine', () => {
	it('advances bobbing phase, collects stars within collision radius, and skips already collected stars', () => {
		const vehicle = createVehiclePreviewState()
		vehicle.worldX = 300
		vehicle.worldY = TRACK_BASE_GROUND_Y

		const vehicleCenterY = vehicle.worldY - CAR_COLLISION_CENTER_OFFSET_Y

		const stars = Array.of<StarCollectible>(
			{
				id: 1,
				worldX: 310,
				worldY: vehicleCenterY,
				radius: STAR_COLLECTIBLE_RADIUS_PIXELS,
				isBonusArc: false,
				bobPhase: 0,
				collected: false,
			},
			{
				id: 2,
				worldX: 900,
				worldY: vehicleCenterY,
				radius: STAR_COLLECTIBLE_RADIUS_PIXELS,
				isBonusArc: false,
				bobPhase: 1,
				collected: false,
			},
			{
				id: 3,
				worldX: 300,
				worldY: vehicleCenterY,
				radius: STAR_COLLECTIBLE_RADIUS_PIXELS,
				isBonusArc: false,
				bobPhase: 0.5,
				collected: true,
			},
		)

		const collectedCount = stepStarCollectibles(stars, vehicle, 0.25)

		expect(collectedCount).toBe(1)
		expect(stars.at(0)?.collected).toBe(true)
		expect(stars.at(1)?.collected).toBe(false)
		expect(stars.at(1)?.bobPhase).toBeGreaterThan(1)
		expect(stars.at(2)?.bobPhase).toBe(0.5)
	})
})
