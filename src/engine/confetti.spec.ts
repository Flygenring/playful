import {describe, expect, it, vi} from 'vitest'
import {
	CONFETTI_MAXIMUM_PARTICLES,
	CONFETTI_PARTICLE_SIZE_PIXELS,
	CONFETTI_SHAPE_VARIANT_COUNT,
} from '@/constant/confetti'
import {
	drawConfettiShape,
	spawnCannonCelebration,
	spawnRadialBurst,
	stepConfettiFrame,
	type ConfettiParticle,
} from './confetti'

function createMockCanvasContext(): CanvasRenderingContext2D {
	return {
		fillStyle: '',
		globalAlpha: 1,
		clearRect: vi.fn(),
		beginPath: vi.fn(),
		moveTo: vi.fn(),
		lineTo: vi.fn(),
		bezierCurveTo: vi.fn(),
		arc: vi.fn(),
		closePath: vi.fn(),
		fill: vi.fn(),
		save: vi.fn(),
		restore: vi.fn(),
		translate: vi.fn(),
		rotate: vi.fn(),
	} as unknown as CanvasRenderingContext2D
}

describe('confetti engine', () => {
	it('spawns radial bursts and caps active particles at CONFETTI_MAXIMUM_PARTICLES', () => {
		const particles = new Array<ConfettiParticle>()

		spawnRadialBurst(particles, 200, 300, 12, Math.PI)
		expect(particles).toHaveLength(12)
		expect(particles.at(0)?.x).toBe(200)
		expect(particles.at(0)?.y).toBe(300)

		spawnRadialBurst(particles, 200, 300, CONFETTI_MAXIMUM_PARTICLES + 25)
		expect(particles).toHaveLength(CONFETTI_MAXIMUM_PARTICLES)
	})

	it('launches dual bottom-corner cannon celebrations inward toward the upper stage', () => {
		const particles = new Array<ConfettiParticle>()

		spawnCannonCelebration(particles, 1000, 800, 20)
		expect(particles).toHaveLength(20)

		const leftCannonParticle = particles.at(0)!
		const rightCannonParticle = particles.at(-1)!
		expect(leftCannonParticle.x).toBe(100)
		expect(leftCannonParticle.velocityX).toBeGreaterThan(0)
		expect(leftCannonParticle.velocityY).toBeLessThan(0)

		expect(rightCannonParticle.x).toBe(900)
		expect(rightCannonParticle.velocityX).toBeLessThan(0)
		expect(rightCannonParticle.velocityY).toBeLessThan(0)
	})

	it('draws all 6 geometric shapes and prunes faded or off-screen particles during stepConfettiFrame', () => {
		const context = createMockCanvasContext()

		for(let shapeIndex = 0; shapeIndex < CONFETTI_SHAPE_VARIANT_COUNT; shapeIndex += 1) {
			drawConfettiShape(context, shapeIndex, 32, '#ffffff')
		}
		expect(context.fill).toHaveBeenCalledTimes(CONFETTI_SHAPE_VARIANT_COUNT)

		const particles = Array.of<ConfettiParticle>(
			{
				x: 150,
				y: 200,
				velocityX: 4,
				velocityY: -2,
				rotation: 0,
				rotationSpeed: 0.1,
				swayPhase: 0,
				swaySpeed: 0.05,
				scale: 1,
				opacity: 0.9,
				fadeRate: 0.01,
				shapeIndex: 1,
				color: '#facc15',
			},
			{
				x: 150,
				y: 800 + CONFETTI_PARTICLE_SIZE_PIXELS + 10,
				velocityX: 0,
				velocityY: 5,
				rotation: 0,
				rotationSpeed: 0,
				swayPhase: 0,
				swaySpeed: 0,
				scale: 1,
				opacity: 0.8,
				fadeRate: 0.01,
				shapeIndex: 0,
				color: '#ffffff',
			},
		)

		stepConfettiFrame(context, particles, 1000, 800, 1 / 60)
		expect(particles).toHaveLength(1)
		expect(particles.at(0)?.y).not.toBe(200)
	})
})
