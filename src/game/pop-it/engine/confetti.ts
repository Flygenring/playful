import {
	CONFETTI_DRAG,
	CONFETTI_FADE_RATE_PER_FRAME,
	CONFETTI_GRAVITY,
	CONFETTI_LAUNCH_SPEED,
	CONFETTI_MAXIMUM_PARTICLES,
	CONFETTI_PARTICLE_SIZE_PIXELS,
	CONFETTI_SHAPE_PALETTE,
	CONFETTI_TARGET_FRAME_SECONDS,
	CONFETTI_UPWARD_LIFT,
	SHAPE_VARIANT_COUNT,
	STANDARD_CONFETTI_BURST_COUNT,
} from '../constant/confetti'
import type {ConfettiParticle} from '../types'
import {drawConfettiShape} from './shapes'

function pickRandomColor(): string {
	const index = Math.floor(Math.random() * CONFETTI_SHAPE_PALETTE.length)
	return CONFETTI_SHAPE_PALETTE.at(index) ?? '#ffffff'
}

export function spawnPopBurst(
	particles: Array<ConfettiParticle>,
	originX: number,
	originY: number,
	count = STANDARD_CONFETTI_BURST_COUNT,
): void {
	for(let index = 0; index < count; index += 1) {
		if(particles.length >= CONFETTI_MAXIMUM_PARTICLES) {
			particles.shift()
		}

		const angle = Math.random() * Math.PI * 2
		const speed = CONFETTI_LAUNCH_SPEED * (0.65 + Math.random() * 0.75)

		particles.push({
			x: originX,
			y: originY,
			velocityX: Math.cos(angle) * speed,
			velocityY: Math.sin(angle) * speed - CONFETTI_UPWARD_LIFT,
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 0.14,
			swayPhase: Math.random() * Math.PI * 2,
			swaySpeed: 0.04 + Math.random() * 0.04,
			scale: 0.8 + Math.random() * 0.45,
			opacity: 1,
			fadeRate: CONFETTI_FADE_RATE_PER_FRAME * (0.75 + Math.random() * 0.5),
			shapeIndex: Math.floor(Math.random() * SHAPE_VARIANT_COUNT),
			color: pickRandomColor(),
		})
	}
}

export function stepConfettiFrame(
	context: CanvasRenderingContext2D,
	particles: Array<ConfettiParticle>,
	viewportWidth: number,
	viewportHeight: number,
	deltaSeconds: number,
): void {
	context.clearRect(0, 0, viewportWidth, viewportHeight)
	if(particles.length === 0) {
		return
	}

	const timeScale = deltaSeconds / CONFETTI_TARGET_FRAME_SECONDS
	const frameDrag = Math.pow(CONFETTI_DRAG, timeScale)

	for(let index = particles.length - 1; index >= 0; index -= 1) {
		const particle = particles.at(index)
		if(!particle) {
			continue
		}

		particle.velocityX *= frameDrag
		particle.velocityY = particle.velocityY * frameDrag + CONFETTI_GRAVITY * timeScale
		particle.swayPhase += particle.swaySpeed * timeScale

		const horizontalFlutter = Math.sin(particle.swayPhase) * 0.6 * timeScale
		particle.x += particle.velocityX * timeScale + horizontalFlutter
		particle.y += particle.velocityY * timeScale
		particle.rotation += particle.rotationSpeed * timeScale
		particle.opacity -= particle.fadeRate * timeScale

		if(particle.opacity <= 0 || particle.y > viewportHeight + CONFETTI_PARTICLE_SIZE_PIXELS) {
			particles.splice(index, 1)
			continue
		}

		context.save()
		context.globalAlpha = Math.max(0, particle.opacity)
		context.translate(particle.x, particle.y)
		context.rotate(particle.rotation)
		drawConfettiShape(
			context,
			particle.shapeIndex,
			CONFETTI_PARTICLE_SIZE_PIXELS * particle.scale,
			particle.color,
		)
		context.restore()
	}
}
