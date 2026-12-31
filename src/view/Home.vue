<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import {useRouter} from 'vue-router'
import ProceduralBackdrop from '@/component/ProceduralBackdrop.vue'
import TriggerHelp from '@/component/TriggerHelp.vue'
import NightGuard from '@/component/overlay/NightGuard.vue'
import TriggerSettings from '@/component/TriggerSettings.vue'
import ScrollArrow from '@/component/lobby/ScrollArrow.vue'
import GameTileCard from '@/component/lobby/GameTileCard.vue'
import TitleSign from '@/component/lobby/TitleSign.vue'
import type {TimeOfDay} from '@/type/graphics'
import type {LobbyGameEntry} from '@/type/lobby'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useSoundEffects} from '@/composable/media/useSoundEffects'
import {TIME_OF_DAY_BACKDROP_PALETTES} from '@/constant/color/backdrop'
import {useGameRegistry} from '@/game/registry'
import {
	LOBBY_BACKDROP_SCROLL_SPEED,
	LOBBY_DEFAULT_SEED,
	LOBBY_SWIPE_EDGE_RESISTANCE,
	LOBBY_SWIPE_MAX_DRAG_PIXELS,
	LOBBY_SWIPE_THRESHOLD_PIXELS,
	LOBBY_TILES_PER_PAGE,
} from '@/constant/interface'
import {
	DAY_START_HOUR,
	EVENING_START_HOUR,
	MAXIMUM_FRAME_DELTA_SECONDS,
	MILLISECONDS_PER_MINUTE,
	MILLISECONDS_PER_SECOND,
	MORNING_START_HOUR,
	NIGHT_START_HOUR,
} from '@/constant/time'
import {ROUTE_NAMES} from '@/router/routes'

const router = useRouter()
const {messages, formatText} = useLocale()
const {settings, isNightRestricted, refreshCooldownClock} = useParentalSession()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()
const {lobbyGames} = useGameRegistry()

function resolveTimeOfDayFromHour(hour: number): TimeOfDay {
	if(hour >= MORNING_START_HOUR && hour < DAY_START_HOUR) {
		return 'morning'
	}
	if(hour >= DAY_START_HOUR && hour < EVENING_START_HOUR) {
		return 'day'
	}
	if(hour >= EVENING_START_HOUR && hour < NIGHT_START_HOUR) {
		return 'evening'
	}
	return 'night'
}

const currentHour = ref<number>(new Date().getHours())
const activeTimeOfDay = computed<TimeOfDay>(() =>
	settings.backdropTheme === 'auto'
		? resolveTimeOfDayFromHour(currentHour.value)
		: settings.backdropTheme,
)
const activeBackdropPalette = computed(() => TIME_OF_DAY_BACKDROP_PALETTES[activeTimeOfDay.value])

const currentPageIndex = ref(0)
const scrollDirection = ref<'up' | 'down'>('down')
const backdropScrollDistance = ref(0)
const activeSwipePointerId = ref<number | null>(null)
const swipeStartCoordinateY = ref(0)
const swipeCurrentCoordinateY = ref(0)
const shouldSuppressTileClick = ref(false)

const activeDragOffsetPixels = computed<number>(() => {
	if(activeSwipePointerId.value === null || settings.reducedMotion) {
		return 0
	}

	const rawDelta = swipeCurrentCoordinateY.value - swipeStartCoordinateY.value
	const isPullingPastTop = rawDelta > 0 && !canScrollPrevious.value
	const isPullingPastBottom = rawDelta < 0 && !canScrollNext.value
	const dampedDelta = isPullingPastTop || isPullingPastBottom
		? rawDelta * LOBBY_SWIPE_EDGE_RESISTANCE
		: rawDelta

	return Math.max(-LOBBY_SWIPE_MAX_DRAG_PIXELS, Math.min(LOBBY_SWIPE_MAX_DRAG_PIXELS, dampedDelta))
})

const swipeTrackStyle = computed<Record<string, string>>(() => ({
	transform: activeDragOffsetPixels.value !== 0 ? `translate3d(0, ${activeDragOffsetPixels.value}px, 0)` : '',
	transition: activeSwipePointerId.value !== null
		? 'none'
		: 'transform 340ms cubic-bezier(0.22, 1.18, 0.36, 1)',
}))

let animationFrameId: number | null = null
let lastTimestampMilliseconds: number | null = null
let hourPollIntervalId: number | null = null

const totalPages = computed(() => Math.max(1, Math.ceil(lobbyGames.value.length / LOBBY_TILES_PER_PAGE)))

watch(totalPages, (nextTotalPages) => {
	if(currentPageIndex.value >= nextTotalPages) {
		currentPageIndex.value = Math.max(0, nextTotalPages - 1)
	}
})

const visibleGames = computed(() => {
	const startIndex = currentPageIndex.value * LOBBY_TILES_PER_PAGE
	return lobbyGames.value.slice(startIndex, startIndex + LOBBY_TILES_PER_PAGE)
})

const canScrollPrevious = computed(() => currentPageIndex.value > 0)
const canScrollNext = computed(() => currentPageIndex.value < totalPages.value - 1)

function showPreviousGamesPage(): void {
	if(!canScrollPrevious.value) {
		return
	}
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	scrollDirection.value = 'up'
	currentPageIndex.value -= 1
}

function showNextGamesPage(): void {
	if(!canScrollNext.value) {
		return
	}
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	scrollDirection.value = 'down'
	currentPageIndex.value += 1
}

function beginVerticalCarouselSwipe(event: PointerEvent): void {
	if(!event.isPrimary || activeSwipePointerId.value !== null) {
		return
	}

	activeSwipePointerId.value = event.pointerId
	swipeStartCoordinateY.value = event.clientY
	swipeCurrentCoordinateY.value = event.clientY
	shouldSuppressTileClick.value = false
}

function trackVerticalCarouselSwipe(event: PointerEvent): void {
	if(!event.isPrimary || event.pointerId !== activeSwipePointerId.value) {
		return
	}

	swipeCurrentCoordinateY.value = event.clientY
}

function finishVerticalCarouselSwipe(event: PointerEvent): void {
	if(!event.isPrimary || event.pointerId !== activeSwipePointerId.value) {
		return
	}

	const verticalTravelPixels = swipeCurrentCoordinateY.value - swipeStartCoordinateY.value
	activeSwipePointerId.value = null

	if(Math.abs(verticalTravelPixels) < LOBBY_SWIPE_THRESHOLD_PIXELS) {
		return
	}

	shouldSuppressTileClick.value = true

	if(verticalTravelPixels < 0) {
		showNextGamesPage()
	} else {
		showPreviousGamesPage()
	}
}

function cancelVerticalCarouselSwipe(event: PointerEvent): void {
	if(event.pointerId === activeSwipePointerId.value) {
		activeSwipePointerId.value = null
	}
}

function suppressAccidentalTileClickAfterSwipe(event: MouseEvent): void {
	if(shouldSuppressTileClick.value) {
		event.stopPropagation()
		shouldSuppressTileClick.value = false
	}
}

function launchGameFromLobby(game: LobbyGameEntry): void {
	void unlockAudioEngine()
	playSynthesizedTone('chime')
	void router.push({name: ROUTE_NAMES.game, params: {gameId: game.routeName}})
}

function stepLobbyBackdrop(timestampMilliseconds: number): void {
	if(!document.hidden && !settings.reducedMotion && lastTimestampMilliseconds !== null) {
		const rawDeltaSeconds = (timestampMilliseconds - lastTimestampMilliseconds) / MILLISECONDS_PER_SECOND
		const safeDeltaSeconds = Math.min(Math.max(rawDeltaSeconds, 0), MAXIMUM_FRAME_DELTA_SECONDS)
		backdropScrollDistance.value += safeDeltaSeconds * LOBBY_BACKDROP_SCROLL_SPEED
	}
	lastTimestampMilliseconds = timestampMilliseconds
	animationFrameId = window.requestAnimationFrame(stepLobbyBackdrop)
}

onMounted(() => {
	refreshCooldownClock()
	animationFrameId = window.requestAnimationFrame(stepLobbyBackdrop)
	hourPollIntervalId = window.setInterval(() => {
		currentHour.value = new Date().getHours()
		refreshCooldownClock()
	}, MILLISECONDS_PER_MINUTE)
})

onUnmounted(() => {
	if(animationFrameId !== null) {
		window.cancelAnimationFrame(animationFrameId)
	}
	if(hourPollIntervalId !== null) {
		window.clearInterval(hourPollIntervalId)
	}
})
</script>

<template>
	<main class="lobby-screen">
		<ProceduralBackdrop
			:seed="LOBBY_DEFAULT_SEED"
			:scroll-distance="backdropScrollDistance"
			:palette="activeBackdropPalette"
			:time-of-day="activeTimeOfDay"
		/>

		<!-- Top Bar: Hanging Sign (Left) & Settings Gear Button (Right) -->
		<header class="lobby-header">
			<TitleSign :title="messages.appTitle"/>
			<p v-if="settings.playerName" class="welcome-banner" role="status">
				{{ formatText(messages.views.lobby.welcomePlayer, {name: settings.playerName}) }}
			</p>
			<div class="lobby-actions-slot">
				<TriggerHelp/>
				<TriggerSettings/>
			</div>
		</header>

		<!-- Centre Carousel: 3x2 Game Tile Grid + Right-Side Vertical Scroll Controls -->
		<section class="lobby-carousel" :aria-label="messages.views.lobby.selectGame">
			<div
				class="carousel-viewport"
				@pointerdown="beginVerticalCarouselSwipe"
				@pointermove="trackVerticalCarouselSwipe"
				@pointerup="finishVerticalCarouselSwipe"
				@pointercancel="cancelVerticalCarouselSwipe"
				@click.capture="suppressAccidentalTileClickAfterSwipe"
			>
				<div class="swipe-track" :style="swipeTrackStyle">
					<Transition :name="settings.reducedMotion ? '' : `slide-page-${scrollDirection}`">
						<div :key="currentPageIndex" class="game-tiles-grid">
							<GameTileCard
								v-for="game in visibleGames"
								:key="game.id"
								:game="game"
								@select-game="launchGameFromLobby"
							/>
						</div>
					</Transition>
				</div>
			</div>
			<div v-if="totalPages > 1" class="vertical-scroll-controls">
				<ScrollArrow
					:aria-label="messages.views.lobby.aria.previousPage"
					direction="up"
					:disabled="!canScrollPrevious"
					@activate="showPreviousGamesPage"
				/>

				<!-- Vertical Pagination Dots -->
				<div
					class="pagination-dots"
					role="status"
					:aria-label="formatText(messages.views.lobby.pageIndicator, { current: currentPageIndex + 1, total: totalPages })"
				>
				<span
					v-for="pageNumber in totalPages"
					:key="pageNumber"
					class="pagination-dot"
					:class="{ 'is-active': pageNumber - 1 === currentPageIndex }"
				/>
				</div>

				<ScrollArrow
					:aria-label="messages.views.lobby.aria.nextPage"
					direction="down"
					:disabled="!canScrollNext"
					@activate="showNextGamesPage"
				/>
			</div>
		</section>

		<Teleport to="body">
			<NightGuard v-if="isNightRestricted"/>
		</Teleport>
	</main>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.lobby-screen {
	position: relative;
	width: 100vw;
	height: 100dvh;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: 0 env(safe-area-inset-right, 1.25rem) env(safe-area-inset-bottom, 1rem) env(safe-area-inset-left, 1.25rem);
	user-select: none;
	-webkit-user-select: none;
	touch-action: none;
}

.lobby-header {
	position: relative;
	z-index: 2;
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 0.75rem;
	padding: 0 1.25rem;
}

.welcome-banner {
	margin: max(1.1rem, env(safe-area-inset-top, 1.1rem)) 0 0;
	padding: 0.5rem 1.2rem;
	border: 3.5px solid var(--color-accent-primary-dark);
	border-bottom-width: 6px;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.9);
	color: var(--color-accent-primary-dark);
	font-size: clamp(1rem, 2.2vw, 1.35rem);
	font-weight: 700;
	text-align: center;
	box-shadow: 0 6px 14px rgba(15, 23, 42, 0.14);
}

.lobby-actions-slot {
	display: flex;
	align-items: center;
	gap: clamp(0.5rem, 1.4vw, 0.9rem);
	margin-top: max(0.75rem, env(safe-area-inset-top, 0.75rem));
}

.lobby-carousel {
	position: relative;
	z-index: 2;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: clamp(0.75rem, 2.2vw, 1.75rem);
	padding: 0.5rem 1.25rem 0.75rem;
	min-height: 0;
}

.carousel-viewport {
	flex: 1;
	max-width: 56rem;
	height: 100%;
	max-height: 26rem;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	touch-action: none;
	padding: 0.35rem;
}

.swipe-track {
	width: 100%;
	height: 100%;
	display: grid;
	place-items: center;
	will-change: transform;
}

.game-tiles-grid {
	grid-area: 1 / 1;
	width: 100%;
	height: 100%;
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	grid-template-rows: repeat(2, minmax(0, 1fr));
	gap: clamp(0.75rem, 1.8vw, 1.35rem);
}

.vertical-scroll-controls {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: clamp(0.65rem, 1.8vh, 1.25rem);
}

/* Directional Vertical Page Slide Transitions */
.slide-page-down-enter-active,
.slide-page-down-leave-active,
.slide-page-up-enter-active,
.slide-page-up-leave-active {
	transition: transform 500ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1);
	will-change: transform, opacity;
}

.slide-page-down-enter-from {
	opacity: 0;
	transform: translate3d(0, 58%, 0) scale(0.96);
}

.slide-page-down-leave-to {
	opacity: 0;
	transform: translate3d(0, -58%, 0) scale(0.96);
}

.slide-page-up-enter-from {
	opacity: 0;
	transform: translate3d(0, -58%, 0) scale(0.96);
}

.slide-page-up-leave-to {
	opacity: 0;
	transform: translate3d(0, 58%, 0) scale(0.96);
}

.pagination-dots {
	display: flex;
	flex-direction: column;
	gap: 0.65rem;
	padding: 0.85rem 0.5rem;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.65);
}

.pagination-dot {
	width: 0.75rem;
	height: 0.75rem;
	border-radius: 999px;
	background: var(--color-border-control);
	transition: transform 160ms ease, background-color 160ms ease;
}

.pagination-dot.is-active {
	background: var(--color-accent-primary);
	transform: scale(1.25);
}

@media (orientation: portrait), (max-width: 640px) {
	.lobby-header {
		flex-wrap: wrap;
	}

	.welcome-banner {
		order: 3;
		flex: 1 0 100%;
		margin-top: 0.35rem;
	}

	.lobby-carousel {
		flex-direction: column;
		gap: clamp(0.85rem, 2.4vh, 1.5rem);
	}

	.carousel-viewport {
		max-width: 30rem;
		max-height: none;
	}

	.game-tiles-grid {
		height: auto;
		align-content: center;
		gap: clamp(1rem, 2.6vw, 1.5rem);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: repeat(3, minmax(0, 1fr));
	}

	.vertical-scroll-controls {
		flex-direction: row;
		gap: clamp(0.85rem, 3vw, 1.5rem);
	}

	.pagination-dots {
		flex-direction: row;
		padding: 0.5rem 0.85rem;
	}
}
</style>
