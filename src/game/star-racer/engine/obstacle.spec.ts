import {describe, expect, it, vi} from 'vitest'
import {
	OBSTACLE_BIG_HEIGHT_PIXELS,
	OBSTACLE_BIG_WIDTH_PIXELS,
	TRACK_BASE_GROUND_Y,
} from '../constant/physics'
import {createVehiclePreviewState} from '../constant/vehicles'
import {
	createClusterObstacle,
	evaluateBigObstacleSurfaceY,
	stepTrackObstacles,
} from './obstacle'

const FLAT_HARMONICS = Array.of({amplitude: 0, frequency: 0.01, phase: 0})

describe('Star Racer obstacle engine', () => {
	it('spawns vehicle-themed small and big obstacles and prevents big mounds on steep hills', () => {
		const carSmall = createClusterObstacle(FLAT_HARMONICS, 500, 0, 'car', 1)
		expect(carSmall.obstacle?.kind).toBe('traffic-cone')
		expect(carSmall.obstacle?.size).toBe('small')
		expect(carSmall.shouldElevateStars).toBe(false)

		const tractorBig = createClusterObstacle(FLAT_HARMONICS, 900, 1, 'tractor', 2)
		expect(tractorBig.obstacle?.kind).toBe('haystack')
		expect(tractorBig.obstacle?.size).toBe('big')
		expect(tractorBig.shouldElevateStars).toBe(true)

		// Steep hill slope forces fallback to a small obstacle so mounds are never untraversable
		const steepHarmonics = Array.of({amplitude: 220, frequency: -0.004, phase: 0})
		const steepFallback = createClusterObstacle(steepHarmonics, 0, 1, 'car', 3)
		expect(steepFallback.obstacle?.kind).toBe('traffic-cone')
		expect(steepFallback.obstacle?.size).toBe('small')
		expect(steepFallback.shouldElevateStars).toBe(false)
	})

	it('pushes and tumbles small obstacles forward when bumped by the vehicle', () => {
		const spawned = createClusterObstacle(FLAT_HARMONICS, 500, 0, 'tractor', 1)
		const bale = spawned.obstacle!
		const initialX = bale.worldX

		const car = createVehiclePreviewState()
		car.worldX = initialX - 40
		car.worldY = TRACK_BASE_GROUND_Y
		car.velocityX = 320
		const onPushed = vi.fn()

		stepTrackObstacles({
			obstacles: Array.of(bale),
			vehicle: car,
			harmonics: FLAT_HARMONICS,
			gentleSpeed: false,
			deltaSeconds: 0.05,
			onObstaclePushed: onPushed,
			onMoundBumped: vi.fn(),
		})

		expect(onPushed).toHaveBeenCalledTimes(1)
		expect(bale.worldX).toBeGreaterThan(initialX)
		expect(bale.velocityX).toBeGreaterThan(0)
		expect(bale.offsetY).toBeLessThan(0)
		expect(bale.rotationRadians).toBeGreaterThan(0)
		expect(bale.hitCount).toBe(1)

		// Small obstacles cannot roll past a big obstacle ahead
		const moundResult = createClusterObstacle(FLAT_HARMONICS, bale.worldX + 200, 1, 'tractor', 2)
		const mound = moundResult.obstacle!
		bale.worldX = mound.worldX - mound.widthPixels * 0.5 - bale.widthPixels * 0.5 - 8
		bale.velocityX = 400

		stepTrackObstacles({
			obstacles: Array.of(bale, mound),
			vehicle: car,
			harmonics: FLAT_HARMONICS,
			gentleSpeed: false,
			deltaSeconds: 0.05,
			onObstaclePushed: vi.fn(),
			onMoundBumped: vi.fn(),
		})

		expect(bale.worldX).toBeLessThanOrEqual(mound.worldX - mound.widthPixels * 0.5)
	})

	it('allows riding down a big mound after landing on top while blocking direct ground climbs', () => {
		const spawned = createClusterObstacle(FLAT_HARMONICS, 500, 1, 'car', 1)
		const mound = spawned.obstacle!
		expect(mound.widthPixels).toBe(OBSTACLE_BIG_WIDTH_PIXELS)
		expect(mound.heightPixels).toBe(OBSTACLE_BIG_HEIGHT_PIXELS)

		// 1. Vehicle lands on top of the mound crown and rides forward down the slope
		const airborneCar = createVehiclePreviewState()
		airborneCar.worldX = mound.worldX + 20
		airborneCar.worldY = evaluateBigObstacleSurfaceY(mound, airborneCar.worldX)! + 2
		airborneCar.velocityX = 240
		airborneCar.velocityY = 120
		airborneCar.isGrounded = false

		stepTrackObstacles({
			obstacles: Array.of(mound),
			vehicle: airborneCar,
			harmonics: FLAT_HARMONICS,
			gentleSpeed: false,
			deltaSeconds: 0.05,
			onObstaclePushed: vi.fn(),
			onMoundBumped: vi.fn(),
		})

		expect(airborneCar.isGrounded).toBe(true)
		expect(airborneCar.tiltRadians).toBeGreaterThan(0)

		// 2. Grounded vehicle driving straight into the steep front is blocked with a bump assist
		const groundCar = createVehiclePreviewState()
		groundCar.worldX = mound.worldX - mound.widthPixels * 0.45
		groundCar.worldY = TRACK_BASE_GROUND_Y
		groundCar.velocityX = 300
		groundCar.isGrounded = true
		const onMoundBumped = vi.fn()

		stepTrackObstacles({
			obstacles: Array.of(mound),
			vehicle: groundCar,
			harmonics: FLAT_HARMONICS,
			gentleSpeed: false,
			deltaSeconds: 0.05,
			onObstaclePushed: vi.fn(),
			onMoundBumped,
		})

		expect(onMoundBumped).toHaveBeenCalledTimes(1)
		expect(groundCar.velocityY).toBeLessThan(0)
	})
})

