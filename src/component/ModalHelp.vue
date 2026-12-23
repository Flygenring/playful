<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ParentalGate from '@/component/ParentalGate.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/useLocale'
import {
	clearAllPlayfulStorageKeys,
	collectStoredApplicationData,
	useParentalSession,
	type StoredDataEntry,
} from '@/composable/useParentalSession'
import {SUPPORTED_LOCALES} from '@/constant/defaultSettings'
import {
	PROJECT_ISSUES_URL,
	PROJECT_NEW_GAME_GUIDE_URL,
	PROJECT_REPOSITORY_URL,
	PROJECT_TRANSLATION_GUIDE_URL,
} from '@/constant/interface'
import {REGISTERED_GAMES, resetAllGameScores} from '@/game/registry'
import {DANISH_DICTIONARY} from '@/locale/da-DK'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import type {LocaleDictionary, SupportedLocale} from '@/type/locale'

type HelpTabKey = 'about' | 'help' | 'games' | 'technical'
type OfflineReadinessState = 'checking' | 'ready' | 'unavailable'
type ResetActionKey = 'scores' | 'settings' | 'all'

const HELP_TABS: ReadonlyArray<HelpTabKey> = Array.of('about', 'help', 'games', 'technical')

const emit = defineEmits<{
	closed: []
}>()

const {activeLocale, formatText, resolveGameTitle, resolveGameDescription} = useLocale()
const {isGameVisibleInLobby, toggleGameLobbyVisibility, resetParentalSettings} = useParentalSession()

/**
 * Local preview locale so users can read the guide in another language
 * without altering the persistent parental language setting.
 */
const previewLocale = ref<SupportedLocale>(activeLocale.value)
const activeTab = ref<HelpTabKey>('about')
const failedThumbnailIds = ref<Set<string>>(new Set())

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'
const offlineState = ref<OfflineReadinessState>('checking')
const areExternalLinksUnlocked = ref(false)
const isLinksGateOpen = ref(false)
const isStorageViewerOpen = ref(false)
const storedEntries = ref<Array<StoredDataEntry>>(new Array<StoredDataEntry>())
const completedResets = ref<Set<ResetActionKey>>(new Set())

const deployedAppUrl = computed(() =>
	typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : './',
)

const previewDictionary = computed<LocaleDictionary>(() =>
	previewLocale.value === 'da-DK' ? DANISH_DICTIONARY : ENGLISH_BRITISH_DICTIONARY,
)

const helpCopy = computed(() => previewDictionary.value.views.help)

const visibleGameCount = computed(
	() => REGISTERED_GAMES.filter((game) => isGameVisibleInLobby(game.id)).length,
)

const gameSummaries = computed(() =>
	REGISTERED_GAMES.map((game) => {
		const isVisible = isGameVisibleInLobby(game.id)
		return {
			id: game.id,
			title: resolveGameTitle(game.id, previewLocale.value),
			description: resolveGameDescription(game.id, previewLocale.value),
			imageUrl: game.imageUrl,
			accentColor: game.accentColor,
			borderColor: game.borderColor,
			isVisible,
			isToggleLocked: isVisible && visibleGameCount.value <= 1,
		}
	}),
)

const externalProjectLinks = computed(() =>
	Array.of(
		{label: helpCopy.value.technical.links.deployedApp, href: deployedAppUrl.value},
		{label: helpCopy.value.technical.links.repository, href: PROJECT_REPOSITORY_URL},
		{label: helpCopy.value.technical.links.issues, href: PROJECT_ISSUES_URL},
		{label: helpCopy.value.technical.links.newGameGuide, href: PROJECT_NEW_GAME_GUIDE_URL},
		{label: helpCopy.value.technical.links.translationGuide, href: PROJECT_TRANSLATION_GUIDE_URL},
	),
)

function refreshStoredEntries(): void {
	storedEntries.value = collectStoredApplicationData()
}

async function detectOfflineReadiness(): Promise<void> {
	if(typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
		offlineState.value = 'unavailable'
		return
	}
	try {
		const registration = await navigator.serviceWorker.getRegistration()
		offlineState.value = registration?.active || navigator.serviceWorker.controller ? 'ready' : 'unavailable'
	} catch {
		offlineState.value = 'unavailable'
	}
}

function markThumbnailFailed(gameId: string): void {
	const nextFailedIds = new Set(failedThumbnailIds.value)
	nextFailedIds.add(gameId)
	failedThumbnailIds.value = nextFailedIds
}

function formatCompactLocale(localeCode: SupportedLocale): string {
	return localeCode === 'da-DK' ? 'DA' : 'EN'
}

function handleResetScores(): void {
	resetAllGameScores()
	completedResets.value = new Set(completedResets.value).add('scores')
	refreshStoredEntries()
}

function handleResetSettings(): void {
	resetParentalSettings()
	completedResets.value = new Set(completedResets.value).add('settings')
	refreshStoredEntries()
}

function handleResetAll(): void {
	clearAllPlayfulStorageKeys()
	resetAllGameScores()
	resetParentalSettings()
	completedResets.value = new Set(['scores', 'settings', 'all'])
	refreshStoredEntries()
}

function unlockExternalLinks(): void {
	isLinksGateOpen.value = false
	areExternalLinksUnlocked.value = true
}

function toggleStorageViewer(): void {
	refreshStoredEntries()
	isStorageViewerOpen.value = !isStorageViewerOpen.value
}

onMounted(() => {
	refreshStoredEntries()
	void detectOfflineReadiness()
})
</script>

<template>
	<ModalBase
		class="help-overlay"
		max-width="34rem"
		:aria-label="helpCopy.title"
		@closed="emit('closed')"
	>
		<header class="help-header">
			<h2 class="help-title">{{ helpCopy.title }}</h2>
			<div class="help-header-actions">
				<div
					class="compact-locale-switch"
					role="radiogroup"
					:aria-label="helpCopy.languageAria"
				>
					<button
						v-for="localeCode in SUPPORTED_LOCALES"
						:key="localeCode"
						type="button"
						role="radio"
						class="locale-pill"
						:aria-checked="previewLocale === localeCode"
						:aria-label="previewDictionary.parental.settings.language.options[localeCode]"
						:class="{'is-selected': previewLocale === localeCode}"
						@click="previewLocale = localeCode"
					>
						{{ formatCompactLocale(localeCode) }}
					</button>
				</div>
				<button
					type="button"
					class="dismiss-action"
					:aria-label="helpCopy.close"
					@click="emit('closed')"
				>
					✕
				</button>
			</div>
		</header>

		<nav class="help-tabs" role="tablist" :aria-label="helpCopy.title">
			<button
				v-for="tabKey in HELP_TABS"
				:key="tabKey"
				type="button"
				role="tab"
				class="help-tab"
				:aria-selected="activeTab === tabKey"
				:class="{'is-active': activeTab === tabKey}"
				@click="activeTab = tabKey"
			>
				{{ helpCopy.tabs[tabKey] }}
			</button>
		</nav>

		<div class="help-body" role="tabpanel">
			<template v-if="activeTab === 'about'">
				<section class="help-section">
					<h3 class="section-heading">{{ helpCopy.features.heading }}</h3>
					<ul class="detail-list">
						<li v-for="(feature, index) in helpCopy.features.items" :key="index">
							{{ feature }}
						</li>
					</ul>
				</section>

				<section class="help-section">
					<h3 class="section-heading">{{ helpCopy.howToUse.heading }}</h3>
					<ul class="detail-list">
						<li v-for="(instruction, index) in helpCopy.howToUse.items" :key="index">
							{{ instruction }}
						</li>
					</ul>
				</section>
			</template>

			<section v-else-if="activeTab === 'help'" class="help-section">
				<h3 class="section-heading">{{ helpCopy.install.title }}</h3>
				<p class="section-summary">{{ helpCopy.install.summary }}</p>
				<dl class="platform-list">
					<div
						v-for="platform in helpCopy.install.platforms"
						:key="platform.name"
						class="platform-item"
					>
						<dt class="platform-name">{{ platform.name }}</dt>
						<dd class="platform-steps">{{ platform.steps }}</dd>
					</div>
				</dl>
			</section>

			<section v-else-if="activeTab === 'games'" class="help-section">
				<h3 class="section-heading">{{ helpCopy.games.heading }}</h3>
				<p class="section-summary">{{ helpCopy.games.summary }}</p>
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
									:aria-label="formatText(helpCopy.games.lobbyToggleAria, {title: game.title})"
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

			<template v-else>
				<section class="help-section">
					<h3 class="section-heading">{{ helpCopy.technical.versionHeading }}</h3>
					<div class="tech-status-grid">
						<span class="tech-badge is-version">
							{{ formatText(helpCopy.technical.versionLabel, {version: appVersion}) }}
						</span>
						<span
							class="tech-badge"
							:class="offlineState === 'ready' ? 'is-ready' : 'is-offline-muted'"
							role="status"
						>
							{{
								offlineState === 'ready'
									? helpCopy.technical.offlineReady
									: offlineState === 'checking'
										? helpCopy.technical.offlineChecking
										: helpCopy.technical.offlineUnavailable
							}}
						</span>
					</div>
				</section>

				<section class="help-section">
					<h3 class="section-heading">{{ helpCopy.technical.linksHeading }}</h3>
					<ul v-if="areExternalLinksUnlocked" class="tech-links-list">
						<li v-for="link in externalProjectLinks" :key="link.href">
							<a
								:href="link.href"
								target="_blank"
								rel="noopener noreferrer"
								class="tech-external-link"
							>
								{{ link.label }} ↗
							</a>
						</li>
					</ul>
					<div v-else class="locked-links-row">
						<p class="section-summary">{{ helpCopy.technical.linksLockedHint }}</p>
						<ActionTrigger variant="outline" @activate="isLinksGateOpen = true">
							{{ helpCopy.technical.unlockLinksAction }}
						</ActionTrigger>
					</div>
				</section>

				<section class="help-section">
					<h3 class="section-heading">{{ helpCopy.technical.resetHeading }}</h3>
					<div class="reset-actions-row">
						<ActionTrigger
							variant="secondary"
							:disabled="completedResets.has('scores')"
							@activate="handleResetScores"
						>
							{{
								completedResets.has('scores')
									? helpCopy.technical.resetDoneLabel
									: helpCopy.technical.resetScoresAction
							}}
						</ActionTrigger>

						<ActionTrigger
							variant="secondary"
							:disabled="completedResets.has('settings')"
							@activate="handleResetSettings"
						>
							{{
								completedResets.has('settings')
									? helpCopy.technical.resetDoneLabel
									: helpCopy.technical.resetSettingsAction
							}}
						</ActionTrigger>

						<ActionTrigger
							variant="outline"
							:disabled="completedResets.has('all')"
							@activate="handleResetAll"
						>
							{{
								completedResets.has('all')
									? helpCopy.technical.resetDoneLabel
									: helpCopy.technical.resetAllAction
							}}
						</ActionTrigger>
					</div>
				</section>

				<section class="help-section">
					<div class="storage-header-row">
						<h3 class="section-heading">{{ helpCopy.technical.storageHeading }}</h3>
						<ActionTrigger variant="secondary" @activate="toggleStorageViewer">
							{{
								isStorageViewerOpen
									? helpCopy.technical.hideStorageAction
									: formatText(helpCopy.technical.viewStorageAction, {count: storedEntries.length})
							}}
						</ActionTrigger>
					</div>

					<div v-if="isStorageViewerOpen" class="storage-viewer">
						<p v-if="storedEntries.length === 0" class="section-summary">
							{{ helpCopy.technical.storageEmpty }}
						</p>
						<div
							v-for="entry in storedEntries"
							:key="entry.key"
							class="storage-entry-card"
						>
							<strong class="storage-entry-key">{{ entry.key }}</strong>
							<pre class="storage-entry-json">{{ JSON.stringify(entry.value, null, 2) }}</pre>
						</div>
					</div>
				</section>
			</template>
		</div>

		<ParentalGate
			v-if="isLinksGateOpen"
			@unlocked="unlockExternalLinks"
			@cancelled="isLinksGateOpen = false"
		/>
	</ModalBase>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.help-overlay {
	font-family: var(--font-family-utility), system-ui;
	font-size: var(--font-size-utility);
	letter-spacing: normal;
}

.help-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
}

.help-title {
	margin: 0;
	font-size: 1.2rem;
	font-weight: 800;
	color: #0f172a;
}

.help-header-actions {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
}

.dismiss-action {
	flex-shrink: 0;
	width: 2rem;
	height: 2rem;
	border: none;
	border-radius: 999px;
	background: #f1f5f9;
	color: #475569;
	font-size: 0.95rem;
	font-weight: 800;
	cursor: pointer;
}

.compact-locale-switch {
	flex-shrink: 0;
	display: inline-flex;
	gap: 0.2rem;
	padding: 0.2rem;
	border-radius: 999px;
	background: #e2e8f0;
}

.locale-pill {
	min-width: 2.3rem;
	padding: 0.3rem 0.55rem;
	border: none;
	border-radius: 999px;
	background: transparent;
	color: #475569;
	font-size: 0.78rem;
	font-weight: 800;
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease;
}

.locale-pill.is-selected {
	background: #0284c7;
	color: #ffffff;
}

.help-tabs {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 0.3rem;
	padding: 0.25rem;
	border-radius: 0.85rem;
	background: #e2e8f0;
}

.help-tab {
	min-height: 2.4rem;
	padding: 0.35rem 0.45rem;
	border: none;
	border-radius: 0.65rem;
	background: transparent;
	color: #475569;
	font-size: 0.84rem;
	font-weight: 800;
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

.help-tab.is-active {
	background: #ffffff;
	color: #0369a1;
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.help-body {
	display: flex;
	flex-direction: column;
	gap: 0.95rem;
	overflow-y: auto;
	padding-right: 0.2rem;
	user-select: text;
	-webkit-user-select: text;
}

.help-section {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	padding: 0.85rem 1rem;
	border-radius: 0.9rem;
	background: #f8fafc;
}

.section-heading {
	margin: 0;
	font-size: 1rem;
	font-weight: 700;
	color: #0369a1;
}

.section-summary {
	margin: 0;
	font-size: 0.9rem;
	line-height: 1.4;
	color: #475569;
}

.detail-list,
.games-list {
	margin: 0;
	padding-left: 1.2rem;
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	font-size: 0.92rem;
	line-height: 1.45;
	color: #334155;
}

.platform-list {
	margin: 0.2rem 0 0;
	display: flex;
	flex-direction: column;
	gap: 0.45rem;
}

.platform-item {
	padding: 0.55rem 0.75rem;
	border-radius: 0.65rem;
	background: #ffffff;
	border: 1px solid #e2e8f0;
}

.platform-name {
	font-size: 0.9rem;
	font-weight: 700;
	color: #0f172a;
}

.platform-steps {
	margin: 0.15rem 0 0;
	font-size: 0.88rem;
	line-height: 1.4;
	color: #475569;
}

.games-list {
	list-style: none;
	padding-left: 0;
	gap: 0.65rem;
}

.game-summary-item {
	display: flex;
	align-items: flex-start;
	gap: 0.85rem;
	padding: 0.6rem 0.75rem;
	border-radius: 0.75rem;
	background: #ffffff;
	border: 1px solid #e2e8f0;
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
	color: #0f172a;
}

.game-summary-description {
	font-size: 0.86rem;
	line-height: 1.38;
	color: #475569;
}

.lobby-visibility-switch {
	flex-shrink: 0;
	position: relative;
	width: 2.35rem;
	height: 1.4rem;
	padding: 0;
	border: 1.5px solid #94a3b8;
	border-radius: 999px;
	background: #cbd5e1;
	cursor: pointer;
	transition: background-color 150ms ease, border-color 150ms ease;
}

.lobby-visibility-switch.is-checked {
	background: #22c55e;
	border-color: #15803d;
}

.lobby-visibility-switch:disabled {
	background: #e2e8f0;
	border-color: #cbd5e1;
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
	background: #ffffff;
	box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
	transition: transform 150ms ease;
}

.lobby-visibility-switch.is-checked .lobby-visibility-thumb {
	transform: translateX(0.92rem);
}

.tech-status-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
}

.tech-badge {
	padding: 0.35rem 0.75rem;
	border-radius: 999px;
	font-size: 0.84rem;
	font-weight: 700;
}

.tech-badge.is-version {
	background: #e0f2fe;
	color: #0369a1;
}

.tech-badge.is-ready {
	background: #dcfce7;
	color: #15803d;
}

.tech-badge.is-offline-muted {
	background: #e2e8f0;
	color: #475569;
}

.locked-links-row,
.storage-header-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	flex-wrap: wrap;
}

.tech-links-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 0.45rem;
}

.tech-external-link {
	display: inline-flex;
	align-items: center;
	gap: 0.3rem;
	padding: 0.45rem 0.75rem;
	border-radius: 0.65rem;
	background: #ffffff;
	border: 1px solid #cbd5e1;
	color: #0369a1;
	font-size: 0.88rem;
	font-weight: 700;
	text-decoration: none;
}

.reset-actions-row {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
}

.storage-viewer {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	margin-top: 0.25rem;
}

.storage-entry-card {
	padding: 0.55rem 0.75rem;
	border-radius: 0.65rem;
	background: #ffffff;
	border: 1px solid #e2e8f0;
}

.storage-entry-key {
	display: block;
	font-size: 0.8rem;
	font-weight: 700;
	color: #0369a1;
	margin-bottom: 0.25rem;
}

.storage-entry-json {
	margin: 0;
	font-size: 0.76rem;
	line-height: 1.35;
	color: #334155;
	white-space: pre-wrap;
	word-break: break-word;
}

@media (max-width: 520px) {
	.help-tabs {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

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

	.reset-actions-row :deep(.action-trigger) {
		flex: 1 1 auto;
		text-align: center;
	}
}
</style>
