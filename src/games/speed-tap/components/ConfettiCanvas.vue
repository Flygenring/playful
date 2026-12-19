<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'
import {useGameLoop} from '@/composables/useGameLoop'
import {useParentalSession} from '@/composables/useParentalSession'
import {spawnRecordCelebration, spawnTapBurst, stepConfettiFrame} from '../engine/confetti'
import type {ConfettiParticle} from '../types'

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
		const viewportWidth = window.innerWidth
		const viewportHeight = window.innerHeight
		stepConfettiFrame(context, particles, viewportWidth, viewportHeight, deltaSeconds)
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
	const width = window.innerWidth
	const height = window.innerHeight

	canvas.width = Math.round(width * devicePixelRatio)
	canvas.height = Math.round(height * devicePixelRatio)
	const context = canvas.getContext('2d')
	if(context) {
		context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
	}
}

function burstAt(originX: number, originY: number): void {
	if(settings.reducedMotion) {
		return
	}
	spawnTapBurst(particles, originX, originY)
	startLoop()
}

function celebrateRecord(): void {
	if(settings.reducedMotion) {
		return
	}
	spawnRecordCelebration(particles, window.innerWidth, window.innerHeight)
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
	celebrateRecord,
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
