<script setup lang="ts">
import {computed} from 'vue'
import {OVERLAY_PALETTE} from '@/constant/color/palette'

const props = withDefaults(
	defineProps<{
		variant?: 'day-break' | 'night'
	}>(),
	{
		variant: 'day-break',
	},
)

const palette = computed(() => {
	if(props.variant === 'night') {
		return {
			backdropFill: OVERLAY_PALETTE.nightMoonBackdrop,
			backdropStroke: OVERLAY_PALETTE.nightBadgeBorder,
			backdropStrokeWidth: 5,
			moonFill: OVERLAY_PALETTE.nightMoonFill,
			moonStroke: OVERLAY_PALETTE.nightMoonBorder,
			moonStrokeWidth: 3.5,
			starFill: OVERLAY_PALETTE.nightMoonStar,
		}
	}

	return {
		backdropFill: OVERLAY_PALETTE.dayMoonBackdrop,
		backdropStroke: 'none',
		backdropStrokeWidth: 0,
		moonFill: OVERLAY_PALETTE.dayMoonFill,
		moonStroke: OVERLAY_PALETTE.dayMoonBorder,
		moonStrokeWidth: 4,
		starFill: OVERLAY_PALETTE.dayMoonStar,
	}
})
</script>

<template>
	<svg class="moon-illustration" viewBox="0 0 120 120" aria-hidden="true">
		<circle
			cx="60"
			cy="60"
			r="50"
			:fill="palette.backdropFill"
			:stroke="palette.backdropStroke"
			:stroke-width="palette.backdropStrokeWidth"
		/>
		<path
			d="M 72 30 A 30 30 0 1 0 92 78 A 24 24 0 1 1 72 30 Z"
			:fill="palette.moonFill"
			:stroke="palette.moonStroke"
			:stroke-width="palette.moonStrokeWidth"
			stroke-linejoin="round"
		/>
		<circle cx="84" cy="40" r="3.5" :fill="palette.starFill"/>
		<circle cx="94" cy="56" r="2.5" :fill="palette.starFill"/>
	</svg>
</template>

<style scoped>
.moon-illustration {
	display: block;
	width: 100%;
	height: 100%;
}
</style>
