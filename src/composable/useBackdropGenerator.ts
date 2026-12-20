import { computed, type Ref } from 'vue'
import {
	BACKDROP_CLOUD_COUNT,
	BACKDROP_HILL_EXTENDED_HANDLE_RATIO,
	BACKDROP_HILL_GENTLE_HANDLE_RATIO,
	BACKDROP_HILL_SEGMENTS,
	BACKDROP_HILL_STEEP_HANDLE_RATIO,
	BACKDROP_STAR_COUNT,
	BACKDROP_STAR_MAXIMUM_Y,
	BACKDROP_STAR_MINIMUM_RADIUS,
	BACKDROP_STAR_RADIUS_RANGE,
	BACKDROP_STAR_TWINKLE_CYCLE_SECONDS,
	BACKDROP_VIEWBOX_HEIGHT,
	BACKDROP_VIEWBOX_WIDTH,
} from '@/constant/interface'
import { createSeededRandom } from '@/engine/seededRandom'
import type {BackdropSceneData} from '@/type/graphics'

type SlopeShapeVariant = 'gentle-both' | 'steep-left' | 'steep-right'

const SLOPE_SHAPE_VARIANTS: ReadonlyArray<SlopeShapeVariant> = Array.of(
	'gentle-both',
	'steep-left',
	'steep-right',
)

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
): string {
	const totalWidth = BACKDROP_VIEWBOX_WIDTH * 2
	const segmentWidth = totalWidth / (BACKDROP_HILL_SEGMENTS * 2)
	const baseY = BACKDROP_VIEWBOX_HEIGHT * baseHeightRatio
	const maxVariance = BACKDROP_VIEWBOX_HEIGHT * amplitudeRatio

	const heights = Array.from({ length: BACKDROP_HILL_SEGMENTS }, () => {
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

	for (let index = 0; index < seamlessHeights.length; index += 1) {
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
	return commands.join(' ')
}

/**
 * Deterministically generates cloud placements, twinkling stars, and three layered parallax hill paths
 * from a numeric seed for crisp, infinitely replayable SVG backgrounds.
 */
export function useBackdropGenerator(seed: Ref<number>) {
	const sceneData = computed<BackdropSceneData>(() => {
		const randomGenerator = createSeededRandom(seed.value)

		const distantHillPath = buildHillRibbonPath(randomGenerator, 0.54, 0.14)
		const midgroundHillPath = buildHillRibbonPath(randomGenerator, 0.68, 0.12)
		const foregroundHillPath = buildHillRibbonPath(randomGenerator, 0.82, 0.08)

		const clouds = Array.from({ length: BACKDROP_CLOUD_COUNT }, (_, index) => ({
			id: `cloud-${seed.value}-${index}`,
			centerX: Math.round(randomGenerator() * BACKDROP_VIEWBOX_WIDTH),
			centerY: Math.round(BACKDROP_VIEWBOX_HEIGHT * (0.12 + randomGenerator() * 0.24)),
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

		return {
			distantHillPath,
			midgroundHillPath,
			foregroundHillPath,
			clouds,
			stars,
		}
	})

	return {
		sceneData,
		viewBoxWidth: BACKDROP_VIEWBOX_WIDTH,
		viewBoxHeight: BACKDROP_VIEWBOX_HEIGHT,
	}
}
