<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'

export type TileIconShape = 'star' | 'rocket' | 'leaf' | 'cloud' | 'blocks' | 'music'

export interface LobbyGameEntry {
	id: string
	routeName: string | null
	title: string
	accentColor: string
	borderColor: string
	iconShape: TileIconShape
}

export interface GameTileCardProps {
	game: LobbyGameEntry
}

const props = defineProps<GameTileCardProps>()

const emit = defineEmits<{
	selectGame: [game: LobbyGameEntry]
}>()

const { messages } = useLocale()

function openSelectedGame(): void {
	emit('selectGame', props.game)
}
</script>

<template>
	<button
		type="button"
		class="game-tile-card"
		:class="{ 'is-placeholder': !game.routeName }"
		:style="{
			'--tile-accent': game.accentColor,
			'--tile-border': game.borderColor,
		}"
		@click="openSelectedGame"
	>
		<div class="tile-artwork">
			<svg class="tile-icon-svg" viewBox="0 0 120 120" aria-hidden="true">
				<circle cx="60" cy="60" r="46" fill="#ffffff" opacity="0.92" />

				<!-- Distinct SVG Shape per Game -->
				<polygon
					v-if="game.iconShape === 'star'"
					points="60,24 70,46 94,49 76,66 81,90 60,78 39,90 44,66 26,49 50,46"
					:fill="game.accentColor"
					:stroke="game.borderColor"
					stroke-width="4"
					stroke-linejoin="round"
				/>

				<g v-else-if="game.iconShape === 'rocket'">
					<path
						d="M 60 22 C 76 38 78 64 72 82 L 48 82 C 42 64 44 38 60 22 Z"
						:fill="game.accentColor"
						:stroke="game.borderColor"
						stroke-width="4"
					/>
					<circle cx="60" cy="52" r="9" fill="#ffffff" :stroke="game.borderColor" stroke-width="3.5" />
					<path d="M 46 72 L 34 86 L 48 82 Z" :fill="game.borderColor" />
					<path d="M 74 72 L 86 86 L 72 82 Z" :fill="game.borderColor" />
				</g>

				<path
					v-else-if="game.iconShape === 'leaf'"
					d="M 34 84 C 34 46 62 28 88 28 C 88 58 70 84 34 84 Z"
					:fill="game.accentColor"
					:stroke="game.borderColor"
					stroke-width="4"
					stroke-linejoin="round"
				/>

				<path
					v-else-if="game.iconShape === 'cloud'"
					d="M 38 78 H 82 A 16 16 0 0 0 80 46 A 22 22 0 0 0 38 50 A 14 14 0 0 0 38 78 Z"
					:fill="game.accentColor"
					:stroke="game.borderColor"
					stroke-width="4"
					stroke-linejoin="round"
				/>

				<g v-else-if="game.iconShape === 'blocks'">
					<rect x="34" y="56" width="24" height="24" rx="5" :fill="game.accentColor" :stroke="game.borderColor" stroke-width="4" />
					<rect x="62" y="56" width="24" height="24" rx="5" :fill="game.accentColor" :stroke="game.borderColor" stroke-width="4" />
					<rect x="48" y="30" width="24" height="24" rx="5" :fill="game.accentColor" :stroke="game.borderColor" stroke-width="4" />
				</g>

				<g v-else>
					<circle cx="46" cy="76" r="11" :fill="game.accentColor" :stroke="game.borderColor" stroke-width="4" />
					<circle cx="76" cy="70" r="11" :fill="game.accentColor" :stroke="game.borderColor" stroke-width="4" />
					<path
						d="M 55 76 V 36 L 85 30 V 70"
						fill="none"
						:stroke="game.borderColor"
						stroke-width="5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</g>
			</svg>
		</div>

		<span class="tile-title">{{ game.title }}</span>

		<span v-if="!game.routeName" class="coming-soon-pill">
			{{ messages.lobby.comingSoonBadge }}
		</span>
	</button>
</template>

<style scoped>
.game-tile-card {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.65rem;
	padding: 1rem;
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

.game-tile-card.is-placeholder {
	opacity: 0.92;
}

.tile-artwork {
	width: clamp(4.25rem, 9vh, 6.25rem);
	height: clamp(4.25rem, 9vh, 6.25rem);
}

.tile-icon-svg {
	display: block;
	width: 100%;
	height: 100%;
}

.tile-title {
	font-size: clamp(1.05rem, 2vw, 1.3rem);
	font-weight: 800;
	text-align: center;
	text-shadow: 0 2px 0 rgba(15, 23, 42, 0.35);
}

.coming-soon-pill {
	padding: 0.2rem 0.65rem;
	border-radius: 999px;
	background: rgba(15, 23, 42, 0.28);
	font-size: 0.78rem;
	font-weight: 700;
	letter-spacing: 0.03em;
}
</style>
