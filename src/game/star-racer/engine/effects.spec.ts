import {describe, expect, it} from 'vitest'
import {SMOKE_SPAWN_INTERVAL_SECONDS} from '../constant/physics'
import {createVehiclePreviewState} from '../constant/vehicles'
import type {ExhaustSmokePuff} from '../types'
import {stepExhaustSmokeEffects} from './effects'

describe('Star Racer exhaust smoke effects', () => {
	it('emits exhaust smoke puffs only for the moving tractor when reducedMotion is disabled', () => {
		const smokePuffs = new Array<ExhaustSmokePuff>()
		const car = createVehiclePreviewState()
		car.velocityX = 180

		// Car does not emit tractor exhaust smoke
		stepExhaustSmokeEffects({
			smokePuffs,
			vehicle: car,
			vehicleType: 'car',
			reducedMotion: false,
			deltaSeconds: SMOKE_SPAWN_INTERVAL_SECONDS + 0.05,
			spawnTimer: 0,
			nextPuffId: 1,
		})
		expect(smokePuffs).toHaveLength(0)

		// Reduced motion suppresses new smoke puffs
		stepExhaustSmokeEffects({
			smokePuffs,
			vehicle: car,
			vehicleType: 'tractor',
			reducedMotion: true,
			deltaSeconds: SMOKE_SPAWN_INTERVAL_SECONDS + 0.05,
			spawnTimer: 0,
			nextPuffId: 1,
		})
		expect(smokePuffs).toHaveLength(0)

		// Moving tractor spawns a smoke puff once interval elapses
		const result = stepExhaustSmokeEffects({
			smokePuffs,
			vehicle: car,
			vehicleType: 'tractor',
			reducedMotion: false,
			deltaSeconds: SMOKE_SPAWN_INTERVAL_SECONDS + 0.05,
			spawnTimer: 0,
			nextPuffId: 1,
		})
		expect(smokePuffs).toHaveLength(1)
		expect(result.nextPuffId).toBe(2)
		expect(result.spawnTimer).toBe(0)
	})

	it('advances existing puffs upward, expands their radius, and removes faded puffs', () => {
		const smokePuffs = Array.of<ExhaustSmokePuff>({
			id: 1,
			worldX: 100,
			worldY: 400,
			radius: 12,
			opacity: 0.2,
			riseSpeedPixelsPerSecond: 100,
		})
		const idleCar = createVehiclePreviewState()

		stepExhaustSmokeEffects({
			smokePuffs,
			vehicle: idleCar,
			vehicleType: 'tractor',
			reducedMotion: false,
			deltaSeconds: 0.1,
			spawnTimer: 0,
			nextPuffId: 2,
		})

		const activePuff = smokePuffs.at(0)
		expect(activePuff).toBeDefined()
		expect(activePuff!.worldY).toBeLessThan(400)
		expect(activePuff!.radius).toBeGreaterThan(12)
		expect(activePuff!.opacity).toBeLessThan(0.2)

		// Advancing further fades opacity below 0 and removes the puff
		stepExhaustSmokeEffects({
			smokePuffs,
			vehicle: idleCar,
			vehicleType: 'tractor',
			reducedMotion: false,
			deltaSeconds: 0.5,
			spawnTimer: 0,
			nextPuffId: 2,
		})
		expect(smokePuffs).toHaveLength(0)
	})
})
