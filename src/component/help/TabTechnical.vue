<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/useLocale'
import {useParentalSession} from '@/composable/useParentalSession'
import {
	PROJECT_ISSUES_URL,
	PROJECT_NEW_GAME_GUIDE_URL,
	PROJECT_REPOSITORY_URL,
	PROJECT_TRANSLATION_GUIDE_URL,
} from '@/constant/interface'
import {
	clearAllPlayfulStorageKeys,
	collectStoredApplicationData,
	type StoredDataEntry,
} from '@/engine/storage'
import {resetAllGameScores} from '@/game/registry'
import type {LocaleDictionary} from '@/type/locale'

type OfflineReadinessState = 'checking' | 'ready' | 'unavailable'
type ResetActionKey = 'scores' | 'settings' | 'all'

const props = defineProps<{
	copy: LocaleDictionary['views']['help']
	areExternalLinksUnlocked: boolean
}>()

const emit = defineEmits<{
	requestUnlockLinks: []
}>()

const {formatText} = useLocale()
const {resetParentalSettings} = useParentalSession()

const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'
const offlineState = ref<OfflineReadinessState>('checking')
const isStorageViewerOpen = ref(false)
const storedEntries = ref<Array<StoredDataEntry>>(new Array<StoredDataEntry>())
const completedResets = ref<Set<ResetActionKey>>(new Set())

const deployedAppUrl = computed(() =>
	typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : './',
)

const externalProjectLinks = computed(() =>
	Array.of(
		{label: props.copy.technical.links.deployedApp, href: deployedAppUrl.value},
		{label: props.copy.technical.links.repository, href: PROJECT_REPOSITORY_URL},
		{label: props.copy.technical.links.issues, href: PROJECT_ISSUES_URL},
		{label: props.copy.technical.links.newGameGuide, href: PROJECT_NEW_GAME_GUIDE_URL},
		{label: props.copy.technical.links.translationGuide, href: PROJECT_TRANSLATION_GUIDE_URL},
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
		offlineState.value =
			registration?.active || navigator.serviceWorker.controller ? 'ready' : 'unavailable'
	} catch {
		offlineState.value = 'unavailable'
	}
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
	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.versionHeading }}</h3>
		<div class="tech-status-grid">
			<span class="tech-badge is-version">
				{{ formatText(copy.technical.versionLabel, {version: appVersion}) }}
			</span>
			<span
				class="tech-badge"
				:class="offlineState === 'ready' ? 'is-ready' : 'is-offline-muted'"
				role="status"
			>
				{{
					offlineState === 'ready'
						? copy.technical.offlineReady
						: offlineState === 'checking'
							? copy.technical.offlineChecking
							: copy.technical.offlineUnavailable
				}}
			</span>
		</div>
	</section>

	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.linksHeading }}</h3>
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
			<p class="section-summary">{{ copy.technical.linksLockedHint }}</p>
			<ActionTrigger variant="outline" @activate="emit('requestUnlockLinks')">
				{{ copy.technical.unlockLinksAction }}
			</ActionTrigger>
		</div>
	</section>

	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.resetHeading }}</h3>
		<div class="reset-actions-row">
			<ActionTrigger
				variant="secondary"
				:disabled="completedResets.has('scores')"
				@activate="handleResetScores"
			>
				{{
					completedResets.has('scores')
						? copy.technical.resetDoneLabel
						: copy.technical.resetScoresAction
				}}
			</ActionTrigger>

			<ActionTrigger
				variant="secondary"
				:disabled="completedResets.has('settings')"
				@activate="handleResetSettings"
			>
				{{
					completedResets.has('settings')
						? copy.technical.resetDoneLabel
						: copy.technical.resetSettingsAction
				}}
			</ActionTrigger>

			<ActionTrigger
				variant="outline"
				:disabled="completedResets.has('all')"
				@activate="handleResetAll"
			>
				{{
					completedResets.has('all')
						? copy.technical.resetDoneLabel
						: copy.technical.resetAllAction
				}}
			</ActionTrigger>
		</div>
	</section>

	<section class="help-section">
		<div class="storage-header-row">
			<h3 class="section-heading">{{ copy.technical.storageHeading }}</h3>
			<ActionTrigger variant="secondary" @activate="toggleStorageViewer">
				{{
					isStorageViewerOpen
						? copy.technical.hideStorageAction
						: formatText(copy.technical.viewStorageAction, {count: storedEntries.length})
				}}
			</ActionTrigger>
		</div>

		<div v-if="isStorageViewerOpen" class="storage-viewer">
			<p v-if="storedEntries.length === 0" class="section-summary">
				{{ copy.technical.storageEmpty }}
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

<style scoped>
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
	.reset-actions-row :deep(.action-trigger) {
		flex: 1 1 auto;
		text-align: center;
	}
}
</style>
