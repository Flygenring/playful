import {SHAPE_VARIANT_COUNT} from '@/game/speed-tap/constant/confetti'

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

	switch(shapeIndex % SHAPE_VARIANT_COUNT) {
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
