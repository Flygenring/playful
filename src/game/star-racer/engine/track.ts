import {createSeededRandom} from '@/engine/seededRandom'
import {
	STAR_ARC_CLUSTER_INTERVAL,
	STAR_ARC_EXTRA_HEIGHT_PIXELS,
	STAR_CLUSTER_SPACING_PIXELS,
	STAR_COLLECTIBLE_RADIUS_PIXELS,
	STAR_GROUND_CLEARANCE_PIXELS,
	STAR_SINGLE_COUNT,
	STAR_TRAIL_COUNT,
	STAR_TRAIL_STEP_PIXELS,
	STARS_PER_LEVEL_MULTIPLIER,
	TRACK_BASE_GROUND_Y,
	TRACK_HORIZONTAL_OVERSCAN_PIXELS,
	TRACK_SAMPLE_STEP_PIXELS,
	TRACK_VIEWBOX_HEIGHT,
	TRACK_VIEWBOX_WIDTH,
} from '../constant/physics'
import type {StarCollectible} from '../types'

export interface TrackHarmonic {
	readonly amplitude: number
	readonly frequency: number
	readonly phase: number
}

export function computeLevelStarQuota(level: number): number {
	return Math.max(1, level) * STARS_PER_LEVEL_MULTIPLIER
}

export function createTrackHarmonics(
	seed: number,
	amplitudeMultiplier = 1,
): ReadonlyArray<TrackHarmonic> {
	const random = createSeededRandom(seed)
	return Array.of<TrackHarmonic>(
		{
			amplitude: (86 + random() * 28) * amplitudeMultiplier,
			frequency: 0.0021 + random() * 0.0005,
			phase: random() * Math.PI * 2,
		},
		{
			amplitude: (44 + random() * 22) * amplitudeMultiplier,
			frequency: 0.0048 + random() * 0.001,
			phase: random() * Math.PI * 2,
		},
		{
			amplitude: (18 + random() * 12) * amplitudeMultiplier,
			frequency: 0.0105 + random() * 0.002,
			phase: random() * Math.PI * 2,
		},
	)
}

/**
 * Evaluates the vertical ground surface Y coordinate (in viewBox space) at a given world X.
 */
export function evaluateTerrainHeight(
	harmonics: ReadonlyArray<TrackHarmonic>,
	worldX: number,
): number {
	let offsetY = 0
	for(const wave of harmonics) {
		offsetY += Math.sin(worldX * wave.frequency + wave.phase) * wave.amplitude
	}
	return TRACK_BASE_GROUND_Y + offsetY
}

/**
 * Evaluates the terrain tangent angle in radians at a given world X.
 */
export function evaluateTerrainSlopeAngle(
	harmonics: ReadonlyArray<TrackHarmonic>,
	worldX: number,
): number {
	let derivativeY = 0
	for(const wave of harmonics) {
		derivativeY +=
			Math.cos(worldX * wave.frequency + wave.phase) * wave.amplitude * wave.frequency
	}
	return Math.atan(derivativeY)
}

/**
 * Builds a closed SVG `<path>` string representing the foreground hill ribbon
 * visible across the current camera window.
 */
export function buildVisibleTerrainPath(
	harmonics: ReadonlyArray<TrackHarmonic>,
	cameraWorldX: number,
	viewBoxWidth = TRACK_VIEWBOX_WIDTH,
	viewBoxHeight = TRACK_VIEWBOX_HEIGHT,
): string {
	const leftBoundaryScreenX = -TRACK_HORIZONTAL_OVERSCAN_PIXELS
	const rightBoundaryScreenX = viewBoxWidth + TRACK_HORIZONTAL_OVERSCAN_PIXELS
	const bottomBoundaryScreenY = viewBoxHeight + 120
	const startOffset = leftBoundaryScreenX - ((((cameraWorldX + leftBoundaryScreenX) % TRACK_SAMPLE_STEP_PIXELS) + TRACK_SAMPLE_STEP_PIXELS) % TRACK_SAMPLE_STEP_PIXELS)
	const startWorldX = cameraWorldX + startOffset
	const firstY = evaluateTerrainHeight(harmonics, startWorldX)
	const commands = Array.of(
		`M ${startOffset.toFixed(1)} ${bottomBoundaryScreenY}`,
		`L ${startOffset.toFixed(1)} ${firstY.toFixed(1)}`,
	)

	const totalColumns = Math.ceil((rightBoundaryScreenX - startOffset) / TRACK_SAMPLE_STEP_PIXELS) + 1
	for(let column = 1; column <= totalColumns; column += 1) {
		const screenX = startOffset + column * TRACK_SAMPLE_STEP_PIXELS
		const worldX = cameraWorldX + screenX
		const groundY = evaluateTerrainHeight(harmonics, worldX)
		commands.push(`L ${screenX.toFixed(1)} ${groundY.toFixed(1)}`)
	}

	const finalScreenX = startOffset + totalColumns * TRACK_SAMPLE_STEP_PIXELS
	commands.push(`L ${finalScreenX.toFixed(1)} ${bottomBoundaryScreenY}`, 'Z')
	return commands.join(' ')
}

/**
 * Spawns either a single ground star or an occasional 3-star jump arc (always elevated over big obstacles, and periodically on open hills).
 */
export function createStarCluster(
	harmonics: ReadonlyArray<TrackHarmonic>,
	clusterStartWorldX: number,
	clusterIndex: number,
	nextStarId: number,
	forceBonusArc = false,
): {stars: Array<StarCollectible>; nextWorldX: number; nextId: number} {
	const isBonusArc = forceBonusArc || (clusterIndex > 0 && clusterIndex % STAR_ARC_CLUSTER_INTERVAL === 0)
	const starCount = isBonusArc ? STAR_TRAIL_COUNT : STAR_SINGLE_COUNT
	const stars = new Array<StarCollectible>()
	let currentId = nextStarId

	for(let step = 0; step < starCount; step += 1) {
		const worldX = clusterStartWorldX + step * STAR_TRAIL_STEP_PIXELS
		const groundY = evaluateTerrainHeight(harmonics, worldX)
		const arcRatio = Math.sin(((step + 0.5) / starCount) * Math.PI)
		const extraLift = isBonusArc ? arcRatio * STAR_ARC_EXTRA_HEIGHT_PIXELS : 0

		stars.push({
			id: currentId++,
			worldX,
			worldY: groundY - STAR_GROUND_CLEARANCE_PIXELS - extraLift,
			radius: STAR_COLLECTIBLE_RADIUS_PIXELS,
			isBonusArc,
			bobPhase: step * 0.9,
			collected: false,
		})
	}

	const nextWorldX =
		clusterStartWorldX +
		starCount * STAR_TRAIL_STEP_PIXELS +
		STAR_CLUSTER_SPACING_PIXELS

	return {
		stars,
		nextWorldX,
		nextId: currentId,
	}
}
