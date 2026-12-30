<script setup lang="ts">
import {computed} from 'vue'
import {LOBBY_SCROLL_ARROW_PALETTE} from '@/constant/color/palette'

const props = defineProps<{
	direction: 'left' | 'right' | 'up'
	isPressed: boolean
}>()

const emit = defineEmits<{
	pressStart: [event: PointerEvent]
	pressEnd: [event: PointerEvent]
}>()

const arrowRotation = computed(() => {
	if(props.direction === 'left') {
		return 'rotate(-90 56 56)'
	}
	if(props.direction === 'right') {
		return 'rotate(90 56 56)'
	}
	return undefined
})

function captureAndBeginPress(event: PointerEvent): void {
	if(event.currentTarget instanceof Element && 'setPointerCapture' in event.currentTarget) {
		event.currentTarget.setPointerCapture(event.pointerId)
	}
	emit('pressStart', event)
}

function finishPress(event: PointerEvent): void {
	emit('pressEnd', event)
}
</script>

<template>
	<button
		type="button"
		class="arrow-pedal"
		:class="[`direction-${direction}`, {'is-pressed': isPressed}]"
		@pointerdown.prevent.stop="captureAndBeginPress"
		@pointerup.stop="finishPress"
		@pointercancel.stop="finishPress"
		@contextmenu.prevent
	>
		<svg class="pedal-svg" viewBox="0 0 112 112" aria-hidden="true">
			<g :transform="arrowRotation">
				<!-- Chunky Ground Drop Shadow -->
				<path
					d="M 56 16 L 96 58 Q 102 64 94 70 L 76 70 L 76 92 Q 76 98 68 98 L 44 98 Q 36 98 36 92 L 36 70 L 18 70 Q 10 64 16 58 Z"
					fill="rgba(15, 23, 42, 0.28)"
				/>

				<!-- Main Cartoon Arrow Body -->
				<path
					d="M 56 10 L 96 52 Q 102 58 94 64 L 76 64 L 76 86 Q 76 92 68 92 L 44 92 Q 36 92 36 86 L 36 64 L 18 64 Q 10 58 16 52 Z"
					:fill="LOBBY_SCROLL_ARROW_PALETTE.bodyFill"
					:stroke="LOBBY_SCROLL_ARROW_PALETTE.bodyBorder"
					stroke-width="6.5"
					stroke-linejoin="round"
				/>

				<!-- Inner Highlight -->
				<path
					d="M 56 19 L 85 52 L 68 52 L 68 82 L 44 82 L 44 52 L 27 52 Z"
					:fill="LOBBY_SCROLL_ARROW_PALETTE.bodyHighlight"
				/>

				<!-- Glossy Specular Shine -->
				<path
					d="M 54 24 L 34 45"
					fill="none"
					stroke="#ffffff"
					stroke-width="5"
					stroke-linecap="round"
					opacity="0.88"
				/>
			</g>
		</svg>
	</button>
</template>

<style scoped>
.arrow-pedal {
	pointer-events: auto;
	width: clamp(6rem, 14.5vw, 8.25rem);
	height: clamp(6rem, 14.5vw, 8.25rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	transition: transform 80ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.arrow-pedal.is-pressed,
.arrow-pedal:active {
	transform: scale(0.91) translateY(4px);
}

.pedal-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
	pointer-events: none;
}
</style>
