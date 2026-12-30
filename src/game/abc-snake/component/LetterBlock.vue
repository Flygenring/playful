<script setup lang="ts">
import {computed} from 'vue'
import {ABC_SNAKE_PALETTE} from '../constant/palette'
import {TARGET_BLOCK_RADIUS_PIXELS} from '../constant/snake'
import type {TargetBlock} from '../types'

const props = defineProps<{
	block: TargetBlock
	isActiveTarget: boolean
	highlightNextTarget: boolean
	reducedMotion: boolean
}>()

const renderY = computed(() =>
	props.reducedMotion
		? props.block.y
		: props.block.y + Math.sin(props.block.bobPhase) * 4,
)

const blockHalfSize = TARGET_BLOCK_RADIUS_PIXELS + 4
const blockFullSize = blockHalfSize * 2
</script>

<template>
	<g :transform="`translate(${block.x.toFixed(1)}, ${renderY.toFixed(1)}) rotate(${block.tiltDegrees})`" class="target-block-entity">
		<!-- Optional Pulsing Halo Around Next Sequence Target (Off by Default) -->
		<circle
			v-if="isActiveTarget && highlightNextTarget"
			cx="0"
			cy="0"
			:r="blockHalfSize + 14"
			fill="none"
			:stroke="ABC_SNAKE_PALETTE.targetHaloColor"
			stroke-width="5"
			stroke-dasharray="10 7"
			:class="['target-halo', {'is-pulsing': !reducedMotion}]"
		/>

		<!-- Chunky Ground Drop Shadow -->
		<rect
			:x="-blockHalfSize + 3"
			:y="-blockHalfSize + 7"
			:width="blockFullSize"
			:height="blockFullSize"
			rx="14"
			fill="rgba(15, 23, 42, 0.28)"
		/>

		<!-- Main Hand-Drawn Rounded Toy Block -->
		<rect
			:x="-blockHalfSize"
			:y="-blockHalfSize"
			:width="blockFullSize"
			:height="blockFullSize"
			rx="14"
			:fill="block.color.fill"
			:stroke="block.color.border"
			stroke-width="6.5"
			stroke-linejoin="round"
		/>

		<!-- Subtle Inner Corner Highlight -->
		<path
			:d="`M ${-blockHalfSize + 10} ${-blockHalfSize + 18} L ${-blockHalfSize + 10} ${-blockHalfSize + 10} L ${-blockHalfSize + 22} ${-blockHalfSize + 10}`"
			fill="none"
			:stroke="block.color.highlight"
			stroke-width="4.5"
			stroke-linecap="round"
			opacity="0.85"
		/>

		<!-- Extra-Large Crisp White Letter or Number Glyph -->
		<text
			x="0"
			y="1"
			text-anchor="middle"
			dominant-baseline="central"
			:fill="block.color.text"
			:stroke="block.color.border"
			stroke-width="3"
			paint-order="stroke"
			:font-size="block.symbol.length > 1 ? 50 : 60"
			font-weight="100"
		>
			{{ block.symbol }}
		</text>
	</g>
</template>
