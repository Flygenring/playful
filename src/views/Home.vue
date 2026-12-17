<script setup lang="ts">
import {useRouter} from 'vue-router'
import { ref } from 'vue'
import { useGameLifecycle } from '@/composables/useGameLifecycle'

const router = useRouter()
const isPlaying = ref(true)

const { isPaused, togglePause } = useGameLifecycle({
	isPlaying,
	onPause: () => {
		// Stop requestAnimationFrame loop & suspend AudioContext
	},
	onResume: () => {
		// Restart requestAnimationFrame loop & resume AudioContext
	},
})
const games = [
	{id: 'asteroid-dodger', title: 'Asteroid Dodger'},
	{id: 'tile-match', title: 'Tile Match'},
]

function launchGame(id: string) {
	router.push({name: 'game', params: {id}})
}
</script>

<template>
	<section class="home-screen">
		<button type="button" @click="togglePause">
			{{ isPaused ? 'Resume' : 'Pause' }}
		</button>
		<h1>Select a Game</h1>
		<div class="game-grid">
			<button
				v-for="game in games"
				:key="game.id"
				type="button"
				class="game-card"
				@click="launchGame(game.id)"
			>
				{{ game.title }}
			</button>
		</div>
	</section>
</template>

<style scoped>
.home-screen {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 2rem;
	padding: 1.5rem;
}

.game-grid {
	display: flex;
	gap: 1rem;
	flex-wrap: wrap;
	justify-content: center;
}

.game-card {
	padding: 1.25rem 2rem;
	font-size: 1.125rem;
	font-weight: 600;
	color: inherit;
	background: #1e293b;
	border: 2px solid #334155;
	border-radius: 0.75rem;
	cursor: pointer;
}

.game-card:hover {
	border-color: #38bdf8;
}
</style>
