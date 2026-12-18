import { computed, type Ref } from 'vue'
import {
	BACKDROP_CLOUD_COUNT,
	BACKDROP_HILL_SEGMENTS,
	BACKDROP_VIEWBOX_HEIGHT,
	BACKDROP_VIEWBOX_WIDTH,
} from '@/constants/interface'
import { createSeededRandom } from '@/engine/seededRandom'
import type { BackdropSceneData } from '@/types/graphics'

/**
 * Generates a double-width quadratic-curve SVG hill path whose second half mirrors
 * the first so horizontal parallax scrolling loops without visual seams.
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

	// Repeat heights across second half so horizontal scrolling loops seamlessly
	const seamlessHeights = heights.concat(heights)
	const startY = seamlessHeights.at(0) ?? baseY
	const commands = Array.of(`M 0 ${BACKDROP_VIEWBOX_HEIGHT}`, `L 0 ${startY.toFixed(1)}`)

	for (let index = 0; index < seamlessHeights.length; index += 1) {
		const currentY = seamlessHeights.at(index) ?? baseY
		const nextY = seamlessHeights.at((index + 1) % seamlessHeights.length) ?? baseY
		const startX = index * segmentWidth
		const endX = (index + 1) * segmentWidth
		const controlX = (startX + endX) / 2
		commands.push(`Q ${controlX.toFixed(1)} ${currentY.toFixed(1)} ${endX.toFixed(1)} ${nextY.toFixed(1)}`)
	}

	commands.push(`L ${totalWidth} ${BACKDROP_VIEWBOX_HEIGHT}`, 'Z')
	return commands.join(' ')
}

/**
 * Deterministically generates cloud placements and three layered parallax hill paths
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

		return {
			distantHillPath,
			midgroundHillPath,
			foregroundHillPath,
			clouds,
		}
	})

	return {
		sceneData,
		viewBoxWidth: BACKDROP_VIEWBOX_WIDTH,
		viewBoxHeight: BACKDROP_VIEWBOX_HEIGHT,
	}
}
