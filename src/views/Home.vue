<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref} from 'vue'
import {useRouter} from 'vue-router'
import ProceduralBackdrop from '@/components/ProceduralBackdrop.vue'
import GeneralSettingsModal from '@/components/GeneralSettingsModal.vue'
import ParentalGate from '@/components/ParentalGate.vue'
import ParentalSettingsModal from '@/components/ParentalSettingsModal.vue'
import ScrollButton from '@/components/lobby/ScrollButton.vue'
import GameTileCard from '@/components/lobby/GameTileCard.vue'
import TitleSign from '@/components/lobby/TitleSign.vue'
import type { LobbyGameEntry } from '@/types/lobby'
import {useLocale} from '@/composables/useLocale'
import {useParentalSession} from '@/composables/useParentalSession'
import {useSoundEffects} from '@/composables/useSoundEffects'
import {GAME_TILE_PALETTES} from '@/constants/colorTheme'
import {
	LOBBY_BACKDROP_SCROLL_SPEED,
	LOBBY_DEFAULT_SEED,
	LOBBY_SWIPE_EDGE_RESISTANCE,
	LOBBY_SWIPE_MAX_DRAG_PIXELS,
	LOBBY_SWIPE_THRESHOLD_PIXELS,
	LOBBY_TILES_PER_PAGE,
	LOBBY_TOTAL_PLACEHOLDER_GAMES,
	PARENTAL_HOLD_DURATION_MILLISECONDS,
} from '@/constants/interface'
import {MAXIMUM_FRAME_DELTA_SECONDS, MILLISECONDS_PER_SECOND} from '@/constants/time'
import {ROUTE_NAME_GAME} from '@/router/routes'

const router = useRouter()
const {messages, formatText} = useLocale()
const {settings} = useParentalSession()
const {playSynthesizedTone, unlockAudioEngine} = useSoundEffects()

const isGeneralSettingsOpen = ref(false)
const isParentalGateOpen = ref(false)
const isSettingsModalOpen = ref(false)
const settingsHoldPointerId = ref<number | null>(null)
let settingsHoldTimeoutIdentifier: number | null = null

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

const placeholderGames = computed<Array<LobbyGameEntry>>(() =>
	Array.from({length: LOBBY_TOTAL_PLACEHOLDER_GAMES}, (_, index) => {
		const stylePreset = GAME_TILE_PALETTES.at(index % GAME_TILE_PALETTES.length) ?? GAME_TILE_PALETTES.at(0)!
		return {
			id: `placeholder-game-${index + 1}`,
			routeName: `placeholder-game-${index + 1}`,
			title: formatText(messages.value.lobby.placeholderGameTitle, {number: index + 1}),
			accentColor: stylePreset.accentColor,
			borderColor: stylePreset.borderColor,
			iconShape: stylePreset.iconShape,
		}
	}),
)

const totalPages = computed(() => Math.max(1, Math.ceil(placeholderGames.value.length / LOBBY_TILES_PER_PAGE)))

const visibleGames = computed(() => {
	const startIndex = currentPageIndex.value * LOBBY_TILES_PER_PAGE
	return placeholderGames.value.slice(startIndex, startIndex + LOBBY_TILES_PER_PAGE)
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
	if(!game.routeName) {
		playSynthesizedTone('gentle-bounce')
		return
	}
	playSynthesizedTone('chime')
	void router.push({name: ROUTE_NAME_GAME, params: {gameId: game.routeName}})
}

function resetSettingsHoldTimer(): void {
	if(settingsHoldTimeoutIdentifier !== null) {
		window.clearTimeout(settingsHoldTimeoutIdentifier)
		settingsHoldTimeoutIdentifier = null
	}
	settingsHoldPointerId.value = null
}

function beginSettingsButtonInteraction(event: PointerEvent): void {
	if(!event.isPrimary || settingsHoldPointerId.value !== null) {
		return
	}
	void unlockAudioEngine()
	settingsHoldPointerId.value = event.pointerId

	if(event.currentTarget instanceof Element && 'setPointerCapture' in event.currentTarget) {
		event.currentTarget.setPointerCapture(event.pointerId)
	}

	settingsHoldTimeoutIdentifier = window.setTimeout(() => {
		resetSettingsHoldTimer()
		playSynthesizedTone('chime')
		isParentalGateOpen.value = true
	}, PARENTAL_HOLD_DURATION_MILLISECONDS)
}

function completeSettingsButtonInteraction(event: PointerEvent): void {
	if(event.pointerId !== settingsHoldPointerId.value) {
		return
	}
	resetSettingsHoldTimer()
	playSynthesizedTone('pop')
	isGeneralSettingsOpen.value = true
}

function cancelSettingsButtonInteraction(event: PointerEvent): void {
	if(event.pointerId === settingsHoldPointerId.value) {
		resetSettingsHoldTimer()
	}
}

function activateSettingsFromKeyboard(): void {
	void unlockAudioEngine()
	playSynthesizedTone('pop')
	isGeneralSettingsOpen.value = true
}

function handleParentalGateUnlocked(): void {
	isParentalGateOpen.value = false
	isSettingsModalOpen.value = true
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
	animationFrameId = window.requestAnimationFrame(stepLobbyBackdrop)
})

onUnmounted(() => {
	resetSettingsHoldTimer()
	if(animationFrameId !== null) {
		window.cancelAnimationFrame(animationFrameId)
	}
})
</script>

<template>
	<main class="lobby-screen">
		<ProceduralBackdrop :seed="LOBBY_DEFAULT_SEED" :scroll-distance="backdropScrollDistance"/>

		<!-- Top Bar: Hanging Sign (Left) & Settings Gear Button (Right) -->
		<header class="lobby-header">
			<TitleSign :title="messages.appTitle"/>

			<button
				type="button"
				class="gear-trigger-button"
				:aria-label="messages.lobby.settingsButtonAriaLabel"
				@pointerdown="beginSettingsButtonInteraction"
				@pointerup="completeSettingsButtonInteraction"
				@pointercancel="cancelSettingsButtonInteraction"
				@keydown.enter.prevent="activateSettingsFromKeyboard"
				@keydown.space.prevent="activateSettingsFromKeyboard"
			>
				<svg class="gear-icon-svg" viewBox="0 0 48 48" aria-hidden="true">
					<circle cx="24" cy="24" r="21" fill="rgba(255, 255, 255, 0.78)" stroke="#cbd5e1" stroke-width="2"/>
					<path
						d="M 21.5 10 H 26.5 L 27.4 14.1 C 28.5 14.5 29.5 15.1 30.4 15.8 L 34.4 14.5 L 36.9 18.8 L 33.8 21.6 C 34 22.4 34.1 23.2 34.1 24 C 34.1 24.8 34 25.6 33.8 26.4 L 36.9 29.2 L 34.4 33.5 L 30.4 32.2 C 29.5 32.9 28.5 33.5 27.4 33.9 L 26.5 38 H 21.5 L 20.6 33.9 C 19.5 33.5 18.5 32.9 17.6 32.2 L 13.6 33.5 L 11.1 29.2 L 14.2 26.4 C 14 25.6 13.9 24.8 13.9 24 C 13.9 23.2 14 22.4 14.2 21.6 L 11.1 18.8 L 13.6 14.5 L 17.6 15.8 C 18.5 15.1 19.5 14.5 20.6 14.1 Z"
						fill="#64748b"
					/>
					<circle cx="24" cy="24" r="5.5" fill="#f8fafc"/>
				</svg>
			</button>
		</header>

		<!-- Centre Carousel: 3x2 Game Tile Grid + Right-Side Vertical Scroll Controls -->
		<section class="lobby-carousel" :aria-label="messages.selectGameHeading">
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
			<div class="vertical-scroll-controls">
				<ScrollButton
					:aria-label="messages.lobby.previousPageAriaLabel"
					direction="up"
					:disabled="!canScrollPrevious"
					@activate="showPreviousGamesPage"
				/>

				<!-- Vertical Pagination Dots -->
				<div
					class="pagination-dots"
					role="status"
					:aria-label="formatText(messages.lobby.pageIndicator, { current: currentPageIndex + 1, total: totalPages })"
				>
				<span
					v-for="pageNumber in totalPages"
					:key="pageNumber"
					class="pagination-dot"
					:class="{ 'is-active': pageNumber - 1 === currentPageIndex }"
				/>
				</div>

				<ScrollButton
					:aria-label="messages.lobby.nextPageAriaLabel"
					direction="down"
					:disabled="!canScrollNext"
					@activate="showNextGamesPage"
				/>
			</div>
		</section>

		<!-- General Settings, Parental Gate & Parental Settings Modals -->
		<GeneralSettingsModal
			v-if="isGeneralSettingsOpen"
			@closed="isGeneralSettingsOpen = false"
		/>

		<ParentalGate
			v-if="isParentalGateOpen"
			@unlocked="handleParentalGateUnlocked"
			@cancelled="isParentalGateOpen = false"
		/>

		<ParentalSettingsModal
			v-if="isSettingsModalOpen"
			@closed="isSettingsModalOpen = false"
		/>
	</main>
</template>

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
	padding: 0 1.25rem;
}

.gear-trigger-button {
	margin-top: max(1rem, env(safe-area-inset-top, 1rem));
	width: 3.25rem;
	height: 3.25rem;
	padding: 0;
	border: none;
	background: transparent;
	cursor: pointer;
	touch-action: none;
	opacity: 0.75;
	transition: opacity 150ms ease, transform 150ms ease;
}

.gear-trigger-button:active {
	opacity: 1;
	transform: rotate(30deg) scale(0.94);
}

.gear-icon-svg {
	display: block;
	width: 100%;
	height: 100%;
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
	background: #94a3b8;
	transition: transform 160ms ease, background-color 160ms ease;
}

.pagination-dot.is-active {
	background: #0284c7;
	transform: scale(1.25);
}
</style>
