<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'
import {useGameLoop} from '@/composable/state/useGameLoop'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {
	spawnCannonCelebration,
	spawnRadialBurst,
	stepConfettiFrame,
	type ConfettiParticle,
} from '@/engine/confetti'

const {settings} = useParentalSession()
const canvasReference = ref<HTMLCanvasElement | null>(null)
const particles = new Array<ConfettiParticle>()

const {startLoop, stopLoop} = useGameLoop({
	enableWakeLock: false,
	onFrame: (deltaSeconds) => {
		const canvas = canvasReference.value
		const context = canvas?.getContext('2d')
		if(!canvas || !context) {
			stopLoop()
			return
		}
		stepConfettiFrame(context, particles, window.innerWidth, window.innerHeight, deltaSeconds)
		if(particles.length === 0) {
			stopLoop()
		}
	},
})

function syncCanvasDimensions(): void {
	const canvas = canvasReference.value
	if(!canvas) {
		return
	}
	const devicePixelRatio = window.devicePixelRatio || 1
	canvas.width = Math.round(window.innerWidth * devicePixelRatio)
	canvas.height = Math.round(window.innerHeight * devicePixelRatio)
	const context = canvas.getContext('2d')
	if(context) {
		context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
	}
}

function burstAt(originX: number, originY: number, count?: number, spreadRadians?: number): void {
	if(settings.reducedMotion) {
		return
	}
	spawnRadialBurst(particles, originX, originY, count, spreadRadians)
	startLoop()
}

function celebrateSides(totalCount?: number): void {
	if(settings.reducedMotion) {
		return
	}
	spawnCannonCelebration(particles, window.innerWidth, window.innerHeight, totalCount)
	startLoop()
}

onMounted(() => {
	syncCanvasDimensions()
	window.addEventListener('resize', syncCanvasDimensions)
})

onUnmounted(() => {
	window.removeEventListener('resize', syncCanvasDimensions)
	stopLoop()
})

defineExpose({
	burstAt,
	celebrateSides,
})
</script>

<template>
	<canvas ref="canvasReference" aria-hidden="true" class="confetti-layer"/>
</template>

<style scoped>
.confetti-layer {
	position: fixed;
	inset: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
	z-index: 8;
}
</style>
