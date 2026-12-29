<script setup lang="ts">
import {computed} from 'vue'
import {STAR_RACER_PALETTE} from '../constant/palette'
import type {StarCollectible} from '../types'

const props = defineProps<{
	star: StarCollectible
	cameraWorldX: number
}>()

const screenX = computed(() => props.star.worldX - props.cameraWorldX)
const screenY = computed(() => props.star.worldY + Math.sin(props.star.bobPhase) * 6)
</script>

<template>
	<g
		v-if="!star.collected"
		:transform="`translate(${screenX.toFixed(1)}, ${screenY.toFixed(1)})`"
		class="star-collectible"
	>
		<polygon
			points="0,-28 8,-9 28,-7 13,7 17,27 0,16 -17,27 -13,7 -28,-7 -8,-9"
			:fill="STAR_RACER_PALETTE.starFill"
			:stroke="STAR_RACER_PALETTE.starBorder"
			stroke-width="4.5"
			stroke-linejoin="round"
		/>
		<polygon
			points="0,-19 5,-6 18,-5 8,4 11,17 0,10 -11,17 -8,4 -18,-5 -5,-6"
			:fill="STAR_RACER_PALETTE.starHighlight"
		/>
	</g>
</template>
