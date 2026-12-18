<script setup lang="ts">
import {useRouter} from 'vue-router'

defineProps<{
	gameId: string;
}>()

const router = useRouter()

function exitToHome() {
	router.push({name: 'home'})
}
</script>

<template>
	<section class="game-stage">
		<header class="hud">
			<button type="button" class="exit-btn" @click="exitToHome">
				← Exit
			</button>
			<span class="game-title">{{ gameId }}</span>
		</header>

		<div class="canvas-container">
			<!-- Mount game canvas or component here -->
			<p>Running: {{ gameId }}</p>
		</div>
	</section>
</template>

<style scoped>
.game-stage {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
}

.hud {
	position: absolute;
	top: 1rem;
	left: 1rem;
	right: 1rem;
	display: flex;
	align-items: center;
	gap: 1rem;
	z-index: 10;
	pointer-events: none;
}

.exit-btn {
	pointer-events: auto;
	padding: 0.5rem 1rem;
	background: rgba(15, 23, 42, 0.8);
	color: #f8fafc;
	border: 1px solid #475569;
	border-radius: 0.5rem;
	cursor: pointer;
}

.canvas-container {
	flex: 1;
	width: 100%;
	height: 100%;
	display: grid;
	place-items: center;
}
</style>
