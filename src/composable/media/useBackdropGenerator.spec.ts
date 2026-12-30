import {ref} from 'vue'
import {describe, expect, it} from 'vitest'
import {BACKDROP_CLOUD_COUNT, BACKDROP_STAR_COUNT, BACKDROP_VIEWBOX_HEIGHT} from '@/constant/interface.ts'
import {createSeededRandom} from '@/engine/seededRandom.ts'
import {useBackdropGenerator} from './useBackdropGenerator.ts'

function extractHillStartAndEndY(pathData: string): {startY: number; endY: number} {
	const moveMatch = /^M 0 \d+ L 0 ([0-9.]+)/.exec(pathData)
	const curveSegments = Array.from(
		pathData.matchAll(/C [0-9.]+ [0-9.]+, [0-9.]+ [0-9.]+, [0-9.]+ ([0-9.]+)/g),
	)
	const lastSegment = curveSegments.at(-1)

	if(!moveMatch || !lastSegment) {
		throw new Error(`Unexpected SVG hill path format: ${pathData}`)
	}

	return {
		startY: Number.parseFloat(moveMatch.at(1) ?? '0'),
		endY: Number.parseFloat(lastSegment.at(1) ?? '0'),
	}
}

describe('seededRandom & useBackdropGenerator', () => {
	it('produces deterministic random sequences from identical 32-bit seeds', () => {
		const firstGenerator = createSeededRandom(104)
		const secondGenerator = createSeededRandom(104)

		const firstSequence = Array.from({length: 5}, () => firstGenerator())
		const secondSequence = Array.from({length: 5}, () => secondGenerator())

		expect(firstSequence).toEqual(secondSequence)
		firstSequence.forEach((value) => {
			expect(value).toBeGreaterThanOrEqual(0)
			expect(value).toBeLessThan(1)
		})
	})

	it('generates identical cloud positions and hill ribbons for the same seed', () => {
		const seedA = ref(42)
		const seedB = ref(42)

		const generatorA = useBackdropGenerator(seedA)
		const generatorB = useBackdropGenerator(seedB)

		expect(generatorA.sceneData.value).toEqual(generatorB.sceneData.value)
		expect(generatorA.sceneData.value.clouds).toHaveLength(BACKDROP_CLOUD_COUNT)
		expect(generatorA.sceneData.value.stars).toHaveLength(BACKDROP_STAR_COUNT)
	})

	it('builds seamless looping hill paths whose start and end Y heights match', () => {
		const seed = ref(77)
		const {sceneData} = useBackdropGenerator(seed)

		const hillPaths = Array.of(
			sceneData.value.distantHillPath,
			sceneData.value.midgroundHillPath,
			sceneData.value.foregroundHillPath,
		)

		hillPaths.forEach((pathData) => {
			const {startY, endY} = extractHillStartAndEndY(pathData)
			expect(startY).toBe(endY)
			expect(startY).toBeGreaterThan(0)
			expect(startY).toBeLessThan(BACKDROP_VIEWBOX_HEIGHT)
		})
	})
})
