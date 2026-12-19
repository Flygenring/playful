<script setup lang="ts">
import {ref, watch} from 'vue'
import type {GameTileCardProps, LobbyGameEntry} from '@/type/lobby'

const props = defineProps<GameTileCardProps>()

const emit = defineEmits<{
	selectGame: [game: LobbyGameEntry]
}>()

const hasImageError = ref(false)

watch(
	() => props.game.imageUrl,
	() => {
		hasImageError.value = false
	},
)

function markImageFailed(): void {
	hasImageError.value = true
}

function openSelectedGame(): void {
	emit('selectGame', props.game)
}
</script>

<template>
	<button
		type="button"
		class="game-tile-card"
		:aria-label="game.title"
		:style="{
			'--tile-accent': game.accentColor,
			'--tile-border': game.borderColor,
		}"
		@click="openSelectedGame"
	>
		<img
			v-if="game.imageUrl && !hasImageError"
			:src="game.imageUrl"
			alt=""
			aria-hidden="true"
			class="tile-artwork"
			@error="markImageFailed"
		/>

		<span v-else class="tile-fallback-title">
			{{ game.title }}
		</span>
	</button>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.game-tile-card {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	aspect-ratio: 3 / 2;
	width: 100%;
	padding: 0;
	overflow: hidden;
	border: 4px solid var(--tile-border);
	border-bottom-width: 8px;
	border-radius: 1.5rem;
	background: var(--tile-accent);
	color: #ffffff;
	cursor: pointer;
	touch-action: manipulation;
	box-shadow: 0 10px 20px rgba(15, 23, 42, 0.16);
	transition: transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.game-tile-card:active {
	transform: scale(0.95) translateY(3px);
}

.tile-artwork {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
	pointer-events: none;
}

.tile-fallback-title {
	padding: 0.75rem 1rem;
	font-size: clamp(1.45rem, 2.8vw, 1.95rem);
	font-weight: 900;
	line-height: 1.15;
	text-align: center;
	text-shadow: 0 2px 0 rgba(15, 23, 42, 0.35);
}
</style>
