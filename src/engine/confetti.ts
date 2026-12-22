import {
	CONFETTI_CELEBRATION_COUNT,
	CONFETTI_DEFAULT_BURST_COUNT,
	CONFETTI_DRAG,
	CONFETTI_FADE_RATE_PER_FRAME,
	CONFETTI_GRAVITY,
	CONFETTI_LAUNCH_SPEED,
	CONFETTI_MAXIMUM_PARTICLES,
	CONFETTI_PARTICLE_SIZE_PIXELS,
	CONFETTI_SHAPE_PALETTE,
	CONFETTI_SHAPE_VARIANT_COUNT,
	CONFETTI_TARGET_FRAME_SECONDS,
	CONFETTI_UPWARD_LIFT,
} from '@/constant/confetti'

export interface ConfettiParticle {
	x: number
	y: number
	velocityX: number
	velocityY: number
	rotation: number
	rotationSpeed: number
	swayPhase: number
	swaySpeed: number
	scale: number
	opacity: number
	fadeRate: number
	shapeIndex: number
	color: string
}

function pickRandomColor(): string {
	const index = Math.floor(Math.random() * CONFETTI_SHAPE_PALETTE.length)
	return CONFETTI_SHAPE_PALETTE.at(index) ?? '#ffffff'
}

/**
 * Draws a crisp vector geometric confetti shape onto a 2D canvas context.
 */
export function drawConfettiShape(
	context: CanvasRenderingContext2D,
	shapeIndex: number,
	size: number,
	color: string,
): void {
	const radius = size * 0.45
	context.fillStyle = color
	context.beginPath()

	switch(shapeIndex % CONFETTI_SHAPE_VARIANT_COUNT) {
		case 0: {
			// Diamond
			context.moveTo(0, -radius)
			context.lineTo(radius * 0.72, 0)
			context.lineTo(0, radius)
			context.lineTo(-radius * 0.72, 0)
			context.closePath()
			break
		}
		case 1: {
			// Five-point star
			for(let point = 0; point < 10; point += 1) {
				const currentRadius = point % 2 === 0 ? radius : radius * 0.44
				const angle = (point * Math.PI) / 5 - Math.PI / 2
				const coordinateX = Math.cos(angle) * currentRadius
				const coordinateY = Math.sin(angle) * currentRadius
				if(point === 0) {
					context.moveTo(coordinateX, coordinateY)
				} else {
					context.lineTo(coordinateX, coordinateY)
				}
			}
			context.closePath()
			break
		}
		case 2: {
			// Heart
			context.moveTo(0, radius * 0.85)
			context.bezierCurveTo(-radius * 1.1, radius * 0.1, -radius * 0.9, -radius * 0.85, 0, -radius * 0.3)
			context.bezierCurveTo(radius * 0.9, -radius * 0.85, radius * 1.1, radius * 0.1, 0, radius * 0.85)
			break
		}
		case 3: {
			// Triangle
			for(let vertex = 0; vertex < 3; vertex += 1) {
				const angle = (vertex * Math.PI * 2) / 3 - Math.PI / 2
				const coordinateX = Math.cos(angle) * radius
				const coordinateY = Math.sin(angle) * radius
				if(vertex === 0) {
					context.moveTo(coordinateX, coordinateY)
				} else {
					context.lineTo(coordinateX, coordinateY)
				}
			}
			context.closePath()
			break
		}
		case 4: {
			// Circle dot
			context.arc(0, 0, radius * 0.68, 0, Math.PI * 2)
			break
		}
		default: {
			// Hexagon
			for(let vertex = 0; vertex < 6; vertex += 1) {
				const angle = (vertex * Math.PI) / 3
				const coordinateX = Math.cos(angle) * radius * 0.85
				const coordinateY = Math.sin(angle) * radius * 0.85
				if(vertex === 0) {
					context.moveTo(coordinateX, coordinateY)
				} else {
					context.lineTo(coordinateX, coordinateY)
				}
			}
			context.closePath()
			break
		}
	}

	context.fill()
}

/**
 * Spawns a radial or upward burst of geometric confetti particles at a screen coordinate.
 */
export function spawnRadialBurst(
	particles: Array<ConfettiParticle>,
	originX: number,
	originY: number,
	count = CONFETTI_DEFAULT_BURST_COUNT,
	spreadRadians = Math.PI * 2,
): void {
	for(let index = 0; index < count; index += 1) {
		if(particles.length >= CONFETTI_MAXIMUM_PARTICLES) {
			particles.shift()
		}

		const angle =
			spreadRadians >= Math.PI * 2
				? Math.random() * Math.PI * 2
				: -Math.PI / 2 + (Math.random() - 0.5) * spreadRadians
		const speed = CONFETTI_LAUNCH_SPEED * (0.65 + Math.random() * 0.75)

		particles.push({
			x: originX,
			y: originY,
			velocityX: Math.cos(angle) * speed,
			velocityY: Math.sin(angle) * speed - CONFETTI_UPWARD_LIFT,
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 0.13,
			swayPhase: Math.random() * Math.PI * 2,
			swaySpeed: 0.04 + Math.random() * 0.04,
			scale: 0.82 + Math.random() * 0.45,
			opacity: 1,
			fadeRate: CONFETTI_FADE_RATE_PER_FRAME * (0.75 + Math.random() * 0.5),
			shapeIndex: Math.floor(Math.random() * CONFETTI_SHAPE_VARIANT_COUNT),
			color: pickRandomColor(),
		})
	}
}

/**
 * Launches dual bottom-corner confetti cannons across the viewport.
 */
export function spawnCannonCelebration(
	particles: Array<ConfettiParticle>,
	viewportWidth: number,
	viewportHeight: number,
	totalCount = CONFETTI_CELEBRATION_COUNT,
): void {
	const halfCount = Math.ceil(totalCount / 2)
	const emitters = Array.of(
		{
			originX: viewportWidth * 0.1,
			originY: viewportHeight + CONFETTI_PARTICLE_SIZE_PIXELS * 0.25,
			baseAngle: -Math.PI * 0.32,
			count: halfCount,
		},
		{
			originX: viewportWidth * 0.9,
			originY: viewportHeight + CONFETTI_PARTICLE_SIZE_PIXELS * 0.25,
			baseAngle: -Math.PI * 0.68,
			count: totalCount - halfCount,
		},
	)

	for(const emitter of emitters) {
		for(let index = 0; index < emitter.count; index += 1) {
			if(particles.length >= CONFETTI_MAXIMUM_PARTICLES) {
				particles.shift()
			}

			const angle = emitter.baseAngle + (Math.random() - 0.5) * 0.45
			const speed = CONFETTI_LAUNCH_SPEED * (1.35 + Math.random() * 0.75)

			particles.push({
				x: emitter.originX,
				y: emitter.originY,
				velocityX: Math.cos(angle) * speed,
				velocityY: Math.sin(angle) * speed - CONFETTI_UPWARD_LIFT * 1.6,
				rotation: Math.random() * Math.PI * 2,
				rotationSpeed: (Math.random() - 0.5) * 0.14,
				swayPhase: Math.random() * Math.PI * 2,
				swaySpeed: 0.04 + Math.random() * 0.04,
				scale: 0.9 + Math.random() * 0.5,
				opacity: 1,
				fadeRate: CONFETTI_FADE_RATE_PER_FRAME * (0.65 + Math.random() * 0.35),
				shapeIndex: Math.floor(Math.random() * CONFETTI_SHAPE_VARIANT_COUNT),
				color: pickRandomColor(),
			})
		}
	}
}

/**
 * Advances and renders one frame of confetti particles onto the target 2D canvas.
 */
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
