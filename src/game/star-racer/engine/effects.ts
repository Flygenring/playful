import {
	CAR_SCALE,
	EXHAUST_LOCAL_X,
	EXHAUST_LOCAL_Y,
	SMOKE_FADE_RATE_PER_SECOND,
	SMOKE_INITIAL_RADIUS_PIXELS,
	SMOKE_INITIAL_RISE_SPEED_PIXELS_PER_SECOND,
	SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND,
	SMOKE_RISE_DECELERATION_RATE,
	SMOKE_SPAWN_INTERVAL_SECONDS,
} from '../constant/physics'
import type {ExhaustSmokePuff, RacerCarState, RacerVehicleType} from '../types'

export interface ExhaustSmokeStepParameters {
	readonly smokePuffs: Array<ExhaustSmokePuff>
	readonly car: RacerCarState
	readonly vehicleType: RacerVehicleType
	readonly reducedMotion: boolean
	readonly deltaSeconds: number
	readonly spawnTimer: number
	readonly nextPuffId: number
}

export interface ExhaustSmokeStepResult {
	readonly spawnTimer: number
	readonly nextPuffId: number
}

/**
 * Updates rising exhaust smoke puffs and emits new puffs from the tractor's stack
 * while driving or boosting.
 */
export function stepExhaustSmokeEffects(
	parameters: ExhaustSmokeStepParameters,
): ExhaustSmokeStepResult {
	const {smokePuffs, car, vehicleType, reducedMotion, deltaSeconds} = parameters
	let {spawnTimer, nextPuffId} = parameters

	for(let index = smokePuffs.length - 1; index >= 0; index -= 1) {
		const puff = smokePuffs.at(index)
		if(!puff) {
			continue
		}
		puff.worldY -= puff.riseSpeedPixelsPerSecond * deltaSeconds
		puff.riseSpeedPixelsPerSecond =
			SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND +
			(puff.riseSpeedPixelsPerSecond - SMOKE_LINGER_RISE_SPEED_PIXELS_PER_SECOND) *
			Math.max(0, 1 - SMOKE_RISE_DECELERATION_RATE * deltaSeconds)
		puff.radius += 10 * deltaSeconds
		puff.opacity -= SMOKE_FADE_RATE_PER_SECOND * deltaSeconds
		if(puff.opacity <= 0) {
			smokePuffs.splice(index, 1)
		}
	}

	if(vehicleType !== 'tractor' || reducedMotion) {
		return {spawnTimer, nextPuffId}
	}

	const isEnginePuffing = car.isBoosting || Math.abs(car.velocityX) > 35
	if(!isEnginePuffing) {
		return {spawnTimer, nextPuffId}
	}

	spawnTimer += deltaSeconds
	const interval = car.isBoosting
		? SMOKE_SPAWN_INTERVAL_SECONDS * 0.72
		: SMOKE_SPAWN_INTERVAL_SECONDS
	if(spawnTimer < interval) {
		return {spawnTimer, nextPuffId}
	}
	spawnTimer = 0

	const totalAngle = car.tiltRadians - car.wheeliePitchRadians
	const cosAngle = Math.cos(totalAngle)
	const sinAngle = Math.sin(totalAngle)
	const scaledLocalX = EXHAUST_LOCAL_X * CAR_SCALE
	const scaledLocalY = EXHAUST_LOCAL_Y * CAR_SCALE
	const worldX = car.worldX + scaledLocalX * cosAngle - scaledLocalY * sinAngle
	const worldY = car.worldY + scaledLocalX * sinAngle + scaledLocalY * cosAngle

	smokePuffs.push({
		id: nextPuffId++,
		worldX,
		worldY,
		radius: SMOKE_INITIAL_RADIUS_PIXELS,
		opacity: 0.95,
		riseSpeedPixelsPerSecond: SMOKE_INITIAL_RISE_SPEED_PIXELS_PER_SECOND,
	})

	return {spawnTimer, nextPuffId}
}
