<script setup lang="ts">
import {computed, ref} from 'vue'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {REGISTERED_GAMES} from '@/game/registry'
import type {LocaleDictionary, SupportedLocale} from '@/type/locale'

const props = defineProps<{
	copy: LocaleDictionary['views']['help']
	previewLocale: SupportedLocale
}>()

const {formatText, resolveGameTitle, resolveGameDescription} = useLocale()
const {isGameVisibleInLobby, toggleGameLobbyVisibility} = useParentalSession()

const failedThumbnailIds = ref<Set<string>>(new Set())

const visibleGameCount = computed(
	() => REGISTERED_GAMES.filter((game) => isGameVisibleInLobby(game.id)).length,
)

const gameSummaries = computed(() =>
	REGISTERED_GAMES.map((game) => {
		const isVisible = isGameVisibleInLobby(game.id)
		return {
			id: game.id,
			title: resolveGameTitle(game.id, props.previewLocale),
			description: resolveGameDescription(game.id, props.previewLocale),
			imageUrl: game.imageUrl,
			accentColor: game.accentColor,
			borderColor: game.borderColor,
			isVisible,
			isToggleLocked: isVisible && visibleGameCount.value <= 1,
		}
	}),
)

function markThumbnailFailed(gameId: string): void {
	const nextFailedIds = new Set(failedThumbnailIds.value)
	nextFailedIds.add(gameId)
	failedThumbnailIds.value = nextFailedIds
}
</script>

<template>
	<section class="help-section">
		<h3 class="section-heading">{{ copy.games.heading }}</h3>
		<p class="section-summary">{{ copy.games.summary }}</p>
		<ul class="games-list">
			<li
				v-for="game in gameSummaries"
				:key="game.id"
				class="game-summary-item"
				:class="{'is-hidden-in-lobby': !game.isVisible}"
			>
				<div
					class="game-thumbnail"
					:style="{'--tile-accent': game.accentColor, '--tile-border': game.borderColor}"
				>
					<img
						v-if="game.imageUrl && !failedThumbnailIds.has(game.id)"
						:src="game.imageUrl"
						alt=""
						aria-hidden="true"
						class="game-thumbnail-image"
						@error="markThumbnailFailed(game.id)"
					/>
					<span v-else class="game-thumbnail-fallback" aria-hidden="true">
						{{ game.title.charAt(0) }}
					</span>
				</div>

				<div class="game-summary-copy">
					<div class="game-title-row">
						<strong class="game-summary-title">{{ game.title }}</strong>
						<button
							type="button"
							role="switch"
							class="lobby-visibility-switch"
							:aria-checked="game.isVisible"
							:aria-label="formatText(copy.games.lobbyToggleAria, {title: game.title})"
							:class="{'is-checked': game.isVisible}"
							:disabled="game.isToggleLocked"
							@click="toggleGameLobbyVisibility(game.id, REGISTERED_GAMES.length)"
						>
							<span class="lobby-visibility-thumb"/>
						</button>
					</div>
					<span class="game-summary-description">{{ game.description }}</span>
				</div>
			</li>
		</ul>
	</section>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.help-section {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	padding: 0.85rem 1rem;
	border-radius: 0.9rem;
	background: var(--color-surface-subtle);
}

.section-heading {
	margin: 0;
	font-size: 1rem;
	font-weight: 700;
	color: var(--color-accent-primary-dark);
}

.section-summary {
	margin: 0;
	font-size: 0.9rem;
	line-height: 1.4;
	color: var(--color-text-secondary);
}

.games-list {
	list-style: none;
	margin: 0;
	padding-left: 0;
	display: flex;
	flex-direction: column;
	gap: 0.65rem;
	font-size: 0.92rem;
	line-height: 1.45;
	color: var(--color-text-secondary);
}

.game-summary-item {
	display: flex;
	align-items: flex-start;
	gap: 0.85rem;
	padding: 0.6rem 0.75rem;
	border-radius: 0.75rem;
	background: var(--color-surface-primary);
	border: 1px solid var(--color-border-subtle);
	transition: opacity 150ms ease;
}

.game-summary-item.is-hidden-in-lobby {
	opacity: 0.6;
}

.game-thumbnail {
	flex-shrink: 0;
	width: 5.25rem;
	aspect-ratio: 3 / 2;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 2.5px solid var(--tile-border);
	border-bottom-width: 4px;
	border-radius: 0.65rem;
	background: var(--tile-accent);
	color: #ffffff;
}

.game-thumbnail-image {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.game-thumbnail-fallback {
	font-size: 1.25rem;
	font-weight: 900;
	text-shadow: 0 2px 0 rgba(15, 23, 42, 0.35);
}

.game-summary-copy {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	min-width: 0;
}

.game-title-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.6rem;
}

.game-summary-title {
	font-size: 0.96rem;
	color: var(--color-text-primary);
}

.game-summary-description {
	font-size: 0.86rem;
	line-height: 1.38;
	color: var(--color-text-secondary);
}

.lobby-visibility-switch {
	flex-shrink: 0;
	position: relative;
	width: 2.35rem;
	height: 1.4rem;
	padding: 0;
	border: 1.5px solid var(--color-border-control);
	border-radius: 999px;
	background: var(--color-border-control);
	cursor: pointer;
	transition: background-color 150ms ease, border-color 150ms ease;
}

.lobby-visibility-switch.is-checked {
	background: var(--color-accent-success);
	border-color: var(--color-accent-success);
}

.lobby-visibility-switch:disabled {
	background: var(--color-border-subtle);
	border-color: var(--color-border-control);
	cursor: not-allowed;
	opacity: 0.7;
}

.lobby-visibility-thumb {
	position: absolute;
	top: 0.1rem;
	left: 0.12rem;
	width: 0.98rem;
	height: 0.98rem;
	border-radius: 999px;
	background: var(--color-surface-primary);
	box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
	transition: transform 150ms ease;
}

.lobby-visibility-switch.is-checked .lobby-visibility-thumb {
	transform: translateX(0.92rem);
}

@media (max-width: 520px) {
	.game-summary-item {
		flex-wrap: wrap;
		align-items: center;
	}

	.game-summary-copy {
		display: contents;
	}

	.game-title-row {
		flex: 1 1 calc(100% - 6.25rem);
		min-width: 0;
	}

	.game-summary-description {
		flex: 1 0 100%;
		margin-top: 0.25rem;
	}
}
</style>
