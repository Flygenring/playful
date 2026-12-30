<script setup lang="ts">
import {computed} from 'vue'
import {ABC_SNAKE_PALETTE} from '../constant/palette'
import {SNAKE_HEAD_RADIUS_PIXELS, TARGET_BLOCK_RADIUS_PIXELS} from '../constant/snake'
import type {SnakeState} from '../types'

const props = defineProps<{
	snake: SnakeState
}>()

const bodySegments = computed(() => {
	const total = props.snake.segments.length
	return Array.from(props.snake.segments)
		.map((segment, index) => {
			let digestBulge = 0
			for(const swallowed of props.snake.swallowedBlocks) {
				if(swallowed.progress > 0.14) {
					const bodyProgress = (swallowed.progress - 0.14) / 0.86
					const segmentRatio = (index + 1) / Math.max(1, total)
					const distance = Math.abs(segmentRatio - bodyProgress)
					if(distance < 0.3) {
						digestBulge = Math.max(digestBulge, (1 - distance / 0.3) * 15)
					}
				}
			}

			return {
				...segment,
				index,
				displayRadius: segment.radius + 3 + digestBulge,
			}
		})
		.reverse()
})

const swallowedRenderItems = computed(() =>
	props.snake.swallowedBlocks
		.filter((item) => item.progress <= 0.17)
		.map((item) => {
			const ratio = Math.min(1, item.progress / 0.17)
			const eased = 1 - Math.pow(1 - ratio, 2)
			const mouthX = props.snake.headX + Math.cos(props.snake.headingRadians) * 16
			const mouthY = props.snake.headY + Math.sin(props.snake.headingRadians) * 16
			return {
				id: item.id,
				symbol: item.symbol,
				color: item.color,
				x: item.startX + (mouthX - item.startX) * eased,
				y: item.startY + (mouthY - item.startY) * eased,
				scale: Math.max(0.32, 1 - eased * 0.68),
				rotation: eased * 25,
			}
		}),
)

const isFacingLeft = computed(() => Math.cos(props.snake.headingRadians) < 0)

const headTransform = computed(() => {
	const degrees = (props.snake.headingRadians * 180) / Math.PI
	const flipY = isFacingLeft.value ? -1 : 1
	const mouthExpansion = Math.max(0, (props.snake.mouthOpenRatio - 0.35) / 0.9)
	const chompPunch = 1 + mouthExpansion * 0.36
	return `translate(${props.snake.headX.toFixed(1)}, ${props.snake.headY.toFixed(1)}) rotate(${degrees.toFixed(1)}) scale(${chompPunch.toFixed(2)}, ${(chompPunch * flipY).toFixed(2)})`
})

/**
 * Side-profile cartoon head matching the reference artwork:
 * rounded dome with happy eyes on top, and a wide smiling mouth opening
 * on the lower-front jaw when approaching or chomping a block.
 */
const sideHeadOutlinePath = computed(() => {
	const radius = SNAKE_HEAD_RADIUS_PIXELS + 2
	const mouthDepth = props.snake.mouthOpenRatio * 24
	if(mouthDepth <= 1) {
		return `M ${radius} 0 A ${radius} ${radius} 0 1 0 ${-radius} 0 A ${radius} ${radius} 0 1 0 ${radius} 0 Z`
	}
	const innerX = 4
	const innerY = 8
	const upperSnoutX = radius + 2
	const upperSnoutY = Math.max(-4, 6 - mouthDepth * 0.45)
	const lowerJawX = 12
	const lowerJawY = radius - 2
	return `M ${innerX} ${innerY} L ${upperSnoutX.toFixed(1)} ${upperSnoutY.toFixed(1)} A ${radius} ${radius} 0 1 0 ${lowerJawX} ${lowerJawY} Z`
})

const blockHalfSize = TARGET_BLOCK_RADIUS_PIXELS
</script>

<template>
	<g class="abc-snake-character" aria-hidden="true">
		<!-- Pass 1: Unified Outer Outline Silhouette (No Inner Black Rings Between Segments) -->
		<g>
			<circle
				v-for="segment in bodySegments"
				:key="`outline-${segment.index}`"
				:cx="segment.x.toFixed(1)"
				:cy="segment.y.toFixed(1)"
				:r="(segment.displayRadius + 5.5).toFixed(1)"
				:fill="ABC_SNAKE_PALETTE.snakeBodyBorder"
			/>
		</g>

		<!-- Pass 2: Continuous Plump Green Segments, Sunny Yellow Spots & Soft Highlights -->
		<g
			v-for="segment in bodySegments"
			:key="`fill-${segment.index}`"
			:transform="`translate(${segment.x.toFixed(1)}, ${segment.y.toFixed(1)})`"
		>
			<circle
				cx="0"
				cy="0"
				:r="segment.displayRadius.toFixed(1)"
				:fill="ABC_SNAKE_PALETTE.snakeBodyFill"
			/>
			<circle
				v-if="segment.hasSpot"
				cx="0"
				cy="0"
				:r="(segment.displayRadius * 0.6).toFixed(1)"
				:fill="ABC_SNAKE_PALETTE.snakeSpotFill"
			/>
			<circle
				:cx="(-segment.displayRadius * 0.25).toFixed(1)"
				:cy="(-segment.displayRadius * 0.32).toFixed(1)"
				:r="(segment.displayRadius * 0.28).toFixed(1)"
				:fill="ABC_SNAKE_PALETTE.snakeBodyHighlight"
				opacity="0.7"
			/>
		</g>

		<!-- Blocks Being Pulled Into the Side-Profile Mouth -->
		<g
			v-for="item in swallowedRenderItems"
			:key="`swallowed-${item.id}`"
			:transform="`translate(${item.x.toFixed(1)}, ${item.y.toFixed(1)}) rotate(${item.rotation.toFixed(1)}) scale(${item.scale.toFixed(2)})`"
		>
			<rect
				:x="-blockHalfSize"
				:y="-blockHalfSize"
				:width="blockHalfSize * 2"
				:height="blockHalfSize * 2"
				rx="14"
				:fill="item.color.fill"
				:stroke="item.color.border"
				stroke-width="6"
			/>
			<text
				x="0"
				y="1"
				text-anchor="middle"
				dominant-baseline="central"
				:fill="item.color.text"
				font-size="44"
				font-weight="900"
			>
				{{ item.symbol }}
			</text>
		</g>

		<!-- Side-Profile Happy Spotted Head (Matching Reference Artwork) -->
		<g :transform="headTransform">
			<!-- Three Yellow Excitement Lines Radiating Off the Snout -->
			<g
				v-if="snake.mouthOpenRatio > 0.42"
				:stroke="ABC_SNAKE_PALETTE.snakeSpotFill"
				stroke-width="6"
				stroke-linecap="round"
			>
				<line x1="26" y1="-28" x2="42" y2="-46"/>
				<line x1="38" y1="-15" x2="60" y2="-23"/>
				<line x1="41" y1="-1" x2="62" y2="1"/>
			</g>

			<!-- Deep Red Mouth Cavity Behind the Lower Jaw Cutout -->
			<path
				v-if="snake.mouthOpenRatio > 0.05"
				d="M 2 6 L 40 4 L 16 39 Z"
				:fill="ABC_SNAKE_PALETTE.snakeMouthInterior"
			/>

			<!-- Main Green Side-Profile Head -->
			<path
				:d="sideHeadOutlinePath"
				:fill="ABC_SNAKE_PALETTE.snakeBodyFill"
				:stroke="ABC_SNAKE_PALETTE.snakeBodyBorder"
				stroke-width="6"
				stroke-linejoin="round"
			/>

			<!-- Yellow Cheek Spot -->
			<circle
				cx="-15"
				cy="9"
				r="12"
				:fill="ABC_SNAKE_PALETTE.snakeSpotFill"
			/>

			<!-- Gentle Smile Line When Mouth Is Closed -->
			<path
				v-if="snake.mouthOpenRatio <= 0.05"
				d="M 12 15 Q 25 20 36 10"
				fill="none"
				:stroke="ABC_SNAKE_PALETTE.snakeBodyBorder"
				stroke-width="4.5"
				stroke-linecap="round"
			/>

			<!-- Two Happy Curved Eyes (^ ^) Above the Mouth -->
			<path
				d="M 4 -15 Q 11 -26 18 -15"
				fill="none"
				:stroke="ABC_SNAKE_PALETTE.snakeBodyBorder"
				stroke-width="4.5"
				stroke-linecap="round"
			/>
			<path
				d="M 21 -12 Q 27 -22 33 -11"
				fill="none"
				:stroke="ABC_SNAKE_PALETTE.snakeBodyBorder"
				stroke-width="4.5"
				stroke-linecap="round"
			/>
		</g>
	</g>
</template>
