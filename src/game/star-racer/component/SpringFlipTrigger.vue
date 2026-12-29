<script setup lang="ts">
import {STAR_RACER_PALETTE} from '../constant/palette'

defineProps<{
	isPressed: boolean
}>()

const emit = defineEmits<{
	activate: [event: PointerEvent]
}>()
</script>

<template>
	<button
		type="button"
		class="spring-flip-trigger"
		:class="{'is-pressed': isPressed}"
		@pointerdown.prevent.stop="emit('activate', $event)"
		@contextmenu.prevent
	>
		<svg class="spring-svg" viewBox="0 0 112 112" aria-hidden="true">
			<!-- Ground Shadow -->
			<ellipse cx="54" cy="104" rx="28" ry="6" fill="rgba(15, 23, 42, 0.25)"/>

			<g transform="rotate(-10 56 60)">
				<!-- Back Half-Loops (Behind the Front Coils) -->
				<g fill="none" stroke-linecap="round">
					<!-- Top open hook back -->
					<path d="M 30 22 C 30 11, 78 11, 80 18" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13"/>
					<path d="M 30 22 C 30 11, 78 11, 80 18" :stroke="STAR_RACER_PALETTE.springCoilBack" stroke-width="6.5"/>

					<!-- Back arc 1 -->
					<path d="M 30 42 C 30 30, 82 28, 82 36" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13"/>
					<path d="M 30 42 C 30 30, 82 28, 82 36" :stroke="STAR_RACER_PALETTE.springCoilBack" stroke-width="6.5"/>

					<!-- Back arc 2 -->
					<path d="M 30 62 C 30 50, 82 48, 82 56" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13"/>
					<path d="M 30 62 C 30 50, 82 48, 82 56" :stroke="STAR_RACER_PALETTE.springCoilBack" stroke-width="6.5"/>

					<!-- Back arc 3 -->
					<path d="M 30 82 C 30 70, 82 68, 82 76" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13"/>
					<path d="M 30 82 C 30 70, 82 68, 82 76" :stroke="STAR_RACER_PALETTE.springCoilBack" stroke-width="6.5"/>
				</g>

				<!-- Front Half-Loops (Overlapping in Front with Metallic Sheen) -->
				<g fill="none" stroke-linecap="round">
					<!-- Front loop 1 -->
					<path d="M 30 22 C 30 34, 82 42, 82 36" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13.5"/>
					<path d="M 30 22 C 30 34, 82 42, 82 36" :stroke="STAR_RACER_PALETTE.springCoilFill" stroke-width="7"/>
					<path d="M 36 27 C 46 33, 64 37, 74 37" :stroke="STAR_RACER_PALETTE.springCoilHighlight" stroke-width="2.5"/>

					<!-- Front loop 2 -->
					<path d="M 30 42 C 30 54, 82 62, 82 56" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13.5"/>
					<path d="M 30 42 C 30 54, 82 62, 82 56" :stroke="STAR_RACER_PALETTE.springCoilFill" stroke-width="7"/>
					<path d="M 36 47 C 46 53, 64 57, 74 57" :stroke="STAR_RACER_PALETTE.springCoilHighlight" stroke-width="2.5"/>

					<!-- Front loop 3 -->
					<path d="M 30 62 C 30 74, 82 82, 82 76" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13.5"/>
					<path d="M 30 62 C 30 74, 82 82, 82 76" :stroke="STAR_RACER_PALETTE.springCoilFill" stroke-width="7"/>
					<path d="M 36 67 C 46 73, 64 77, 74 77" :stroke="STAR_RACER_PALETTE.springCoilHighlight" stroke-width="2.5"/>

					<!-- Bottom open hook front -->
					<path d="M 30 82 C 30 93, 56 97, 62 96" :stroke="STAR_RACER_PALETTE.springCoilBorder" stroke-width="13.5"/>
					<path d="M 30 82 C 30 93, 56 97, 62 96" :stroke="STAR_RACER_PALETTE.springCoilFill" stroke-width="7"/>
					<path d="M 36 87 C 43 91, 51 94, 57 94" :stroke="STAR_RACER_PALETTE.springCoilHighlight" stroke-width="2.5"/>
				</g>
			</g>
		</svg>
	</button>
</template>

<style scoped>
.spring-flip-trigger {
	pointer-events: auto;
	width: clamp(8rem, 19vw, 10.75rem);
	height: clamp(8rem, 19vw, 10.75rem);
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	transform-origin: 50% 92%;
	animation: spring-pop-in 420ms cubic-bezier(0.34, 1.56, 0.64, 1),
	spring-idle-bounce 1.15s ease-in-out 420ms infinite;
	transition: transform 90ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.spring-flip-trigger.is-pressed,
.spring-flip-trigger:active {
	animation: none;
	transform: scaleY(0.66) scaleX(1.16) translateY(8px);
}

.spring-svg {
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
	pointer-events: none;
}

@keyframes spring-pop-in {
	0% {
		transform: scaleY(0.25) scaleX(1.25) translateY(22px);
		opacity: 0;
	}
	55% {
		transform: scaleY(1.18) scaleX(0.9) translateY(-10px);
		opacity: 1;
	}
	80% {
		transform: scaleY(0.92) scaleX(1.06) translateY(2px);
	}
	100% {
		transform: scaleY(1) scaleX(1) translateY(0);
		opacity: 1;
	}
}

@keyframes spring-idle-bounce {
	0%,
	100% {
		transform: scaleY(1) scaleX(1) translateY(0);
	}
	30% {
		transform: scaleY(0.88) scaleX(1.07) translateY(3px);
	}
	60% {
		transform: scaleY(1.09) scaleX(0.94) translateY(-7px);
	}
}

@media (prefers-reduced-motion: reduce) {
	.spring-flip-trigger {
		animation: none;
	}
}
</style>
