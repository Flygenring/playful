import {computed, ref, type Ref} from 'vue'
import {
	BACKDROP_CLOUD_BASE_Y_RATIO,
	BACKDROP_CLOUD_COUNT,
	BACKDROP_CLOUD_MINIMUM_Y_RATIO,
	BACKDROP_CLOUD_SPAN_Y_RATIO,
	BACKDROP_DISTANT_HILL_BASE_RATIO,
	BACKDROP_FOREGROUND_HILL_BASE_RATIO,
	BACKDROP_HILL_EXTENDED_HANDLE_RATIO,
	BACKDROP_HILL_GENTLE_HANDLE_RATIO,
	BACKDROP_HILL_SEGMENTS,
	BACKDROP_HILL_STEEP_HANDLE_RATIO,
	BACKDROP_MIDGROUND_HILL_BASE_RATIO,
	BACKDROP_STAR_COUNT,
	BACKDROP_STAR_MAXIMUM_Y,
	BACKDROP_STAR_MINIMUM_RADIUS,
	BACKDROP_STAR_RADIUS_RANGE,
	BACKDROP_STAR_TWINKLE_CYCLE_SECONDS,
	BACKDROP_VIEWBOX_HEIGHT,
	BACKDROP_VIEWBOX_WIDTH,
} from '@/constant/interface.ts'
import {createSeededRandom} from '@/engine/seededRandom.ts'
import type {BackdropCow, BackdropSceneData, BackdropTree} from '@/type/graphics.ts'

type SlopeShapeVariant = 'gentle-both' | 'steep-left' | 'steep-right'

const SLOPE_SHAPE_VARIANTS: ReadonlyArray<SlopeShapeVariant> = Array.of(
	'gentle-both',
	'steep-left',
	'steep-right',
)

interface HillRibbonResult {
	readonly path: string
	readonly sampleHeightAt: (x: number) => number
}

function evaluateCubicBezierCoordinate(
	parameter: number,
	start: number,
	firstControl: number,
	secondControl: number,
	end: number,
): number {
	const inverse = 1 - parameter
	return (
		inverse * inverse * inverse * start +
		3 * inverse * inverse * parameter * firstControl +
		3 * inverse * parameter * parameter * secondControl +
		parameter * parameter * end
	)
}

function resolveHandleRatios(variant: SlopeShapeVariant): {startRatio: number; endRatio: number} {
	if(variant === 'steep-left') {
		return {
			startRatio: BACKDROP_HILL_STEEP_HANDLE_RATIO,
			endRatio: BACKDROP_HILL_EXTENDED_HANDLE_RATIO,
		}
	}
	if(variant === 'steep-right') {
		return {
			startRatio: 1 - BACKDROP_HILL_EXTENDED_HANDLE_RATIO,
			endRatio: 1 - BACKDROP_HILL_STEEP_HANDLE_RATIO,
		}
	}
	return {
		startRatio: BACKDROP_HILL_GENTLE_HANDLE_RATIO,
		endRatio: 1 - BACKDROP_HILL_GENTLE_HANDLE_RATIO,
	}
}

/**
 * Generates a double-width cubic-curve SVG hill path whose second half mirrors
 * the first so horizontal parallax scrolling loops without visual seams.
 * Each segment randomly varies between rolling, steep-left, and steep-right slopes.
 */
function buildHillRibbonPath(
	randomGenerator: () => number,
	baseHeightRatio: number,
	amplitudeRatio: number,
): HillRibbonResult {
	const totalWidth = BACKDROP_VIEWBOX_WIDTH * 2
	const segmentWidth = totalWidth / (BACKDROP_HILL_SEGMENTS * 2)
	const baseY = BACKDROP_VIEWBOX_HEIGHT * baseHeightRatio
	const maxVariance = BACKDROP_VIEWBOX_HEIGHT * amplitudeRatio

	const heights = Array.from({length: BACKDROP_HILL_SEGMENTS}, () => {
		return baseY + (randomGenerator() - 0.5) * maxVariance
	})

	const slopeVariants = Array.from({length: BACKDROP_HILL_SEGMENTS}, () => {
		const variantIndex = Math.floor(randomGenerator() * SLOPE_SHAPE_VARIANTS.length)
		return SLOPE_SHAPE_VARIANTS.at(variantIndex) ?? 'gentle-both'
	})

	// Repeat heights and slope shapes across second half so horizontal scrolling loops seamlessly
	const seamlessHeights = heights.concat(heights)
	const seamlessVariants = slopeVariants.concat(slopeVariants)
	const startY = seamlessHeights.at(0) ?? baseY
	const commands = Array.of(`M 0 ${BACKDROP_VIEWBOX_HEIGHT}`, `L 0 ${startY.toFixed(1)}`)

	for(let index = 0; index < seamlessHeights.length; index += 1) {
		const currentY = seamlessHeights.at(index) ?? baseY
		const nextY = seamlessHeights.at((index + 1) % seamlessHeights.length) ?? baseY
		const variant = seamlessVariants.at(index) ?? 'gentle-both'
		const {startRatio, endRatio} = resolveHandleRatios(variant)

		const startX = index * segmentWidth
		const endX = (index + 1) * segmentWidth
		const firstControlX = startX + segmentWidth * startRatio
		const secondControlX = startX + segmentWidth * endRatio

		commands.push(
			`C ${firstControlX.toFixed(1)} ${currentY.toFixed(1)}, ${secondControlX.toFixed(1)} ${nextY.toFixed(1)}, ${endX.toFixed(1)} ${nextY.toFixed(1)}`,
		)
	}

	commands.push(`L ${totalWidth} ${BACKDROP_VIEWBOX_HEIGHT}`, 'Z')

	function sampleHeightAt(targetX: number): number {
		const wrappedX = ((targetX % BACKDROP_VIEWBOX_WIDTH) + BACKDROP_VIEWBOX_WIDTH) % BACKDROP_VIEWBOX_WIDTH
		const segmentIndex = Math.min(
			BACKDROP_HILL_SEGMENTS - 1,
			Math.floor(wrappedX / segmentWidth),
		)
		const currentY = seamlessHeights.at(segmentIndex) ?? baseY
		const nextY = seamlessHeights.at(segmentIndex + 1) ?? baseY
		const variant = seamlessVariants.at(segmentIndex) ?? 'gentle-both'
		const {startRatio, endRatio} = resolveHandleRatios(variant)

		const startX = segmentIndex * segmentWidth
		const endX = (segmentIndex + 1) * segmentWidth
		const firstControlX = startX + segmentWidth * startRatio
		const secondControlX = startX + segmentWidth * endRatio

		// Approximate cubic parameter `t` for `targetX` via binary search
		let low = 0
		let high = 1
		for(let step = 0; step < 12; step += 1) {
			const mid = (low + high) * 0.5
			const sampleX = evaluateCubicBezierCoordinate(mid, startX, firstControlX, secondControlX, endX)
			if(sampleX < wrappedX) {
				low = mid
			} else {
				high = mid
			}
		}
		const parameter = (low + high) * 0.5
		return evaluateCubicBezierCoordinate(parameter, currentY, currentY, nextY, nextY)
	}

	return {
		path: commands.join(' '),
		sampleHeightAt,
	}
}

/**
 * Deterministically generates cloud placements, twinkling stars, and three layered parallax hill paths
 * from a numeric seed for crisp, infinitely replayable SVG backgrounds.
 */
export function useBackdropGenerator(seed: Ref<number>, elevationRatio: Ref<number> = ref(0)) {
	const sceneData = computed<BackdropSceneData>(() => {
		const randomGenerator = createSeededRandom(seed.value)
		const safeElevation = Math.max(-0.25, Math.min(0.35, elevationRatio.value))

		const distantHill = buildHillRibbonPath(
			randomGenerator,
			BACKDROP_DISTANT_HILL_BASE_RATIO - safeElevation,
			0.14,
		)
		const midgroundHill = buildHillRibbonPath(
			randomGenerator,
			BACKDROP_MIDGROUND_HILL_BASE_RATIO - safeElevation,
			0.12,
		)
		const foregroundHill = buildHillRibbonPath(
			randomGenerator,
			BACKDROP_FOREGROUND_HILL_BASE_RATIO - safeElevation,
			0.08,
		)

		const cloudBaseYRatio = Math.max(
			BACKDROP_CLOUD_MINIMUM_Y_RATIO,
			BACKDROP_CLOUD_BASE_Y_RATIO - safeElevation * 0.25,
		)
		const cloudSpanYRatio = Math.max(0.12, BACKDROP_CLOUD_SPAN_Y_RATIO - safeElevation * 0.35)

		const clouds = Array.from({length: BACKDROP_CLOUD_COUNT}, (_, index) => ({
			id: `cloud-${seed.value}-${index}`,
			centerX: Math.round(randomGenerator() * BACKDROP_VIEWBOX_WIDTH),
			centerY: Math.round(BACKDROP_VIEWBOX_HEIGHT * (cloudBaseYRatio + randomGenerator() * cloudSpanYRatio),),
			radius: Math.round(34 + randomGenerator() * 26),
			speedMultiplier: 0.4 + randomGenerator() * 0.5,
		}))

		const stars = Array.from({length: BACKDROP_STAR_COUNT}, (_, index) => ({
			id: `star-${seed.value}-${index}`,
			centerX: Math.round(32 + randomGenerator() * (BACKDROP_VIEWBOX_WIDTH - 64)),
			centerY: Math.round(28 + randomGenerator() * BACKDROP_STAR_MAXIMUM_Y),
			radius: Number((BACKDROP_STAR_MINIMUM_RADIUS + randomGenerator() * BACKDROP_STAR_RADIUS_RANGE).toFixed(2)),
			twinkleDelaySeconds: Number((randomGenerator() * BACKDROP_STAR_TWINKLE_CYCLE_SECONDS).toFixed(2)),
		}))

		const midgroundTrees = new Array<BackdropTree>()
		for(const [index, slotX] of Array.of(130, 440, 790, 1070).entries()) {
			const x = slotX + (randomGenerator() - 0.5) * 65
			const scale = Number((0.64 + randomGenerator() * 0.22).toFixed(2))
			const y = Number((midgroundHill.sampleHeightAt(x) + 10).toFixed(1))
			midgroundTrees.push({id: `mid-tree-a-${seed.value}-${index}`, x, y, scale})
			midgroundTrees.push({id: `mid-tree-b-${seed.value}-${index}`, x: x + BACKDROP_VIEWBOX_WIDTH, y, scale})
		}

		const midgroundCows = new Array<BackdropCow>()
		for(const [index, slotX] of Array.of(290, 620, 940).entries()) {
			const x = slotX + (randomGenerator() - 0.5) * 70
			const scale = Number((0.76 + randomGenerator() * 0.16).toFixed(2))
			const facingDirection: 1 | -1 = randomGenerator() > 0.45 ? 1 : -1
			const y = Number((midgroundHill.sampleHeightAt(x) + 10).toFixed(1))
			midgroundCows.push({id: `mid-cow-a-${seed.value}-${index}`, x, y, scale, facingDirection})
			midgroundCows.push({id: `mid-cow-b-${seed.value}-${index}`, x: x + BACKDROP_VIEWBOX_WIDTH, y, scale, facingDirection})
		}

		const foregroundTrees = new Array<BackdropTree>()
		for(const [index, slotX] of Array.of(210, 750).entries()) {
			const x = slotX + (randomGenerator() - 0.5) * 75
			const scale = Number((0.88 + randomGenerator() * 0.24).toFixed(2))
			const y = Number((foregroundHill.sampleHeightAt(x) + 12).toFixed(1))
			foregroundTrees.push({id: `fore-tree-a-${seed.value}-${index}`, x, y, scale})
			foregroundTrees.push({id: `fore-tree-b-${seed.value}-${index}`, x: x + BACKDROP_VIEWBOX_WIDTH, y, scale})
		}

		const foregroundCows = new Array<BackdropCow>()
		for(const [index, slotX] of Array.of(430, 970).entries()) {
			const x = slotX + (randomGenerator() - 0.5) * 85
			const scale = Number((0.82 + randomGenerator() * 0.16).toFixed(2))
			const facingDirection: 1 | -1 = randomGenerator() > 0.45 ? 1 : -1
			const y = Number((foregroundHill.sampleHeightAt(x) + 14).toFixed(1))
			foregroundCows.push({id: `fore-cow-a-${seed.value}-${index}`, x, y, scale, facingDirection})
			foregroundCows.push({id: `fore-cow-b-${seed.value}-${index}`, x: x + BACKDROP_VIEWBOX_WIDTH, y, scale, facingDirection})
		}

		return {
			distantHillPath: distantHill.path,
			midgroundHillPath: midgroundHill.path,
			foregroundHillPath: foregroundHill.path,
			clouds,
			stars,
			midgroundTrees,
			midgroundCows,
			foregroundTrees,
			foregroundCows,
		}
	})

	return {
		sceneData,
		viewBoxWidth: BACKDROP_VIEWBOX_WIDTH,
		viewBoxHeight: BACKDROP_VIEWBOX_HEIGHT,
	}
}
