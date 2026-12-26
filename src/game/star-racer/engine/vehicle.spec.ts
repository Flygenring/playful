import {describe, expect, it, vi} from 'vitest'
import {TRACK_BASE_GROUND_Y} from '../constant/physics'
import {createVehiclePreviewState} from '../constant/vehicles'
import {launchVehicleHop, stepVehiclePhysics} from './vehicle'

const FLAT_HARMONICS = Array.of({amplitude: 0, frequency: 0.01, phase: 0})

describe('Star Racer vehicle physics', () => {
	it('accelerates forward, clamps worldX at 0 in reverse, and decelerates when coasting', () => {
		const car = createVehiclePreviewState()
		car.worldY = TRACK_BASE_GROUND_Y
		const onLanded = vi.fn()

		stepVehiclePhysics({
			vehicle: car,
			harmonics: FLAT_HARMONICS,
			vehicleType: 'car',
			gentleSpeed: false,
			isForwardHeld: true,
			isReverseHeld: false,
			deltaSeconds: 0.1,
			onLanded,
		})

		expect(car.velocityX).toBeGreaterThan(0)
		expect(car.worldX).toBeGreaterThan(0)
		expect(car.wheelRotationRadians).toBeGreaterThan(0)

		const speedBeforeCoast = car.velocityX
		stepVehiclePhysics({
			vehicle: car,
			harmonics: FLAT_HARMONICS,
			vehicleType: 'car',
			gentleSpeed: false,
			isForwardHeld: false,
			isReverseHeld: false,
			deltaSeconds: 0.1,
			onLanded,
		})
		expect(car.velocityX).toBeLessThan(speedBeforeCoast)

		// Reversing past start clamps worldX cleanly at 0
		car.worldX = 2
		car.velocityX = -200
		stepVehiclePhysics({
			vehicle: car,
			harmonics: FLAT_HARMONICS,
			vehicleType: 'car',
			gentleSpeed: false,
			isForwardHeld: false,
			isReverseHeld: true,
			deltaSeconds: 0.1,
			onLanded,
		})
		expect(car.worldX).toBe(0)
		expect(onLanded).not.toHaveBeenCalled()
	})

	it('launches grounded vehicles into a hop, ignores mid-air hops, and fires onLanded upon touchdown', () => {
		const car = createVehiclePreviewState()
		car.worldY = TRACK_BASE_GROUND_Y
		const onLanded = vi.fn()

		expect(launchVehicleHop(car, FLAT_HARMONICS, false)).toBe(true)
		expect(car.isGrounded).toBe(false)
		expect(car.velocityY).toBeLessThan(0)

		// Secondary hop while airborne is ignored
		expect(launchVehicleHop(car, FLAT_HARMONICS, false)).toBe(false)

		for(let step = 0; step < 30; step += 1) {
			stepVehiclePhysics({
				vehicle: car,
				harmonics: FLAT_HARMONICS,
				vehicleType: 'car',
				gentleSpeed: false,
				isForwardHeld: false,
				isReverseHeld: false,
				deltaSeconds: 0.05,
				onLanded,
			})
			if(car.isGrounded) {
				break
			}
		}

		expect(car.isGrounded).toBe(true)
		expect(car.worldY).toBe(TRACK_BASE_GROUND_Y)
		expect(onLanded).toHaveBeenCalledTimes(1)
	})

	it('pitches vehicles into wheelies on launch/uphill with stronger lift for larger wheels', () => {
		// Steep uphill slope around worldX = 0 (negative derivative in screen Y)
		const steepUphillHarmonics = Array.of({amplitude: 160, frequency: -0.004, phase: 0})
		const smallWheelCar = createVehiclePreviewState()
		smallWheelCar.worldY = TRACK_BASE_GROUND_Y
		const largeWheelTractor = createVehiclePreviewState()
		largeWheelTractor.worldY = TRACK_BASE_GROUND_Y

		for(let step = 0; step < 8; step += 1) {
			stepVehiclePhysics({
				vehicle: smallWheelCar,
				harmonics: steepUphillHarmonics,
				vehicleType: 'car',
				gentleSpeed: false,
				isForwardHeld: true,
				isReverseHeld: false,
				deltaSeconds: 0.05,
				onLanded: vi.fn(),
			})
			stepVehiclePhysics({
				vehicle: largeWheelTractor, harmonics: steepUphillHarmonics,
				vehicleType: 'tractor',
				gentleSpeed: false,
				isForwardHeld: true,
				isReverseHeld: false,
				deltaSeconds: 0.05,
				onLanded: vi.fn(),
			})
		}

		expect(smallWheelCar.wheeliePitchRadians).toBeGreaterThan(0)
		expect(largeWheelTractor.wheeliePitchRadians).toBeGreaterThan(smallWheelCar.wheeliePitchRadians,)
	})
})
