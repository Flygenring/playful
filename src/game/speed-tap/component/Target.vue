<script setup lang="ts">
import {ref} from 'vue'

defineProps<{
	promptText: string
	isPressed: boolean
}>()

const emit = defineEmits<{
	pressStart: [event: PointerEvent]
	pressEnd: [event: PointerEvent]
}>()

const targetReference = ref<HTMLButtonElement | null>(null)

function getCenterCoordinates(): {x: number; y: number} | null {
	if(!targetReference.value) {
		return null
	}
	const bounds = targetReference.value.getBoundingClientRect()
	return {
		x: bounds.left + bounds.width / 2,
		y: bounds.top + bounds.height / 2,
	}
}

function containsEventTarget(target: EventTarget | null): boolean {
	return Boolean(targetReference.value && target && targetReference.value.contains(target as Node))
}

function captureAndBeginPress(event: PointerEvent): void {
	if(event.currentTarget instanceof Element && 'setPointerCapture' in event.currentTarget) {
		event.currentTarget.setPointerCapture(event.pointerId)
	}
	emit('pressStart', event)
}

function finishPress(event: PointerEvent): void {
	emit('pressEnd', event)
}

defineExpose({
	getCenterCoordinates,
	containsEventTarget,
})
</script>

<template>
	<button
		ref="targetReference"
		type="button"
		class="tap-target"
		:class="{'is-pressed': isPressed}"
		@pointerdown.prevent="captureAndBeginPress"
		@pointerup="finishPress"
		@pointercancel="finishPress"
		@contextmenu.prevent
	>
		{{ promptText }}
	</button>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.tap-target {
	position: relative;
	z-index: 5;
	width: 13.25rem;
	height: 13.25rem;
	border: 5px solid var(--speed-tap-border);
	border-bottom-width: 11px;
	border-radius: 50%;
	background: var(--speed-tap-target-surface);
	color: var(--speed-tap-target-text);
	font-size: 2.35rem;
	font-weight: 900;
	letter-spacing: 0.04em;
	cursor: pointer;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	box-shadow: 0 12px 28px rgba(15, 23, 42, 0.24);
	transition: transform 80ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.tap-target.is-pressed {
	transform: scale(0.93) translateY(3px);
}

@media (min-width: 480px) {
	.tap-target {
		width: 15.25rem;
		height: 15.25rem;
	}
}
</style>
