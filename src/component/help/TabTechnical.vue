<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/state/useLocale'
import {useParentalSession} from '@/composable/session/useParentalSession'
import {useServiceWorkerUpdate} from '@/composable/session/useServiceWorkerUpdate'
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

type ResetActionKey = 'scores' | 'settings' | 'all'

const props = defineProps<{
	copy: LocaleDictionary['views']['help']
	isTechnicalUnlocked: boolean
}>()

const emit = defineEmits<{
	requestUnlockTechnical: []
}>()

const {formatText} = useLocale()
const {resetParentalSettings} = useParentalSession()
const {
	currentVersion,
	availableVersion,
	status: updateStatus,
	currentDownloadFile,
	downloadedFileUrls,
	downloadedFiles,
	totalFiles,
	progressPercent,
	cacheBuckets,
	totalCachedFilesCount,
	refreshCacheBuckets,
	removeCachedFile,
	deleteCacheBucket,
	checkForUpdates,
	downloadAndInstallUpdate,
	applyUpdateAndReload,
} = useServiceWorkerUpdate()

const isCacheDetailsOpen = ref(false)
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

function clearSavedScores(): void {
	resetAllGameScores()
	completedResets.value = new Set(completedResets.value).add('scores')
	refreshStoredEntries()
}

function restoreDefaultSettings(): void {
	resetParentalSettings()
	completedResets.value = new Set(completedResets.value).add('settings')
	refreshStoredEntries()
}

function wipeAllLocalData(): void {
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

function toggleCacheDetails(): void {
	void refreshCacheBuckets()
	isCacheDetailsOpen.value = !isCacheDetailsOpen.value
}

onMounted(() => {
	refreshStoredEntries()
	void checkForUpdates()
})
</script>

<template>
	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.versionHeading }}</h3>
		<div class="tech-status-grid">
			<span class="tech-badge is-version">
						{{ formatText(copy.technical.currentVersionLabel, {version: currentVersion}) }}
			</span>
			<span
				v-if="availableVersion && (updateStatus === 'available' || updateStatus === 'downloading' || updateStatus === 'ready')"
				class="tech-badge is-update-available"
			>
				{{ formatText(copy.technical.availableVersionLabel, {version: availableVersion}) }}
 			</span>
			<span
				class="tech-badge"
				:class="updateStatus === 'unsupported' ? 'is-offline-muted' : 'is-ready'"
				role="status"
			>
				{{
					updateStatus === 'unsupported'
						? copy.technical.offlineUnavailable
						: updateStatus === 'checking'
							? copy.technical.offlineChecking
							: copy.technical.offlineReady
				}}
			</span>
		</div>

		<!-- Download Progress Bar While New Service Worker Caches Assets -->
		<div v-if="updateStatus === 'downloading'" class="update-progress-block" role="status">
			<div class="update-progress-labels">
				<strong>
					{{ formatText(copy.technical.updateDownloadingLabel, {percent: progressPercent}) }}
				</strong>
				<span v-if="totalFiles > 0">
					{{ formatText(copy.technical.updateProgressFiles, {loaded: downloadedFiles, total: totalFiles}) }}
				</span>
			</div>
			<div
				class="update-progress-track"
				role="progressbar"
				:aria-valuenow="progressPercent"
				aria-valuemin="0"
				aria-valuemax="100"
			>
				<div class="update-progress-fill" :style="{width: `${progressPercent}%`}"/>
			</div>
		</div>

		<!-- Update Ready / Manual Check Controls -->
		<div class="update-actions-row">
			<ActionTrigger
				v-if="updateStatus === 'ready'"
				variant="primary"
				@activate="applyUpdateAndReload"
			>
				{{ copy.technical.applyUpdateAction }}
			</ActionTrigger>
			<ActionTrigger
				v-else-if="updateStatus === 'available'"
				variant="primary"
				@activate="downloadAndInstallUpdate"
			>
				{{ copy.technical.downloadUpdateAction }}
			</ActionTrigger>
			<ActionTrigger
				v-else-if="updateStatus !== 'downloading' && updateStatus !== 'unsupported'"
				variant="secondary"
				:disabled="updateStatus === 'checking'"
				@activate="checkForUpdates"
			>
				{{
					updateStatus === 'up-to-date'
						? `${copy.technical.upToDateLabel} · ${copy.technical.checkUpdatesAction}`
						: copy.technical.checkUpdatesAction
				}}
			</ActionTrigger>
			<ActionTrigger variant="outline" @activate="toggleCacheDetails">
				{{
					isCacheDetailsOpen
						? copy.technical.hideCacheDetailsAction
						: formatText(copy.technical.showCacheDetailsAction, {count: totalCachedFilesCount})
				}}
			</ActionTrigger>
		</div>

		<!-- Expandable Cache & Incoming Download Inspector -->
		<div v-if="isCacheDetailsOpen" class="cache-details-panel">
			<div
				v-if="updateStatus === 'downloading' || downloadedFileUrls.length > 0"
				class="cache-bucket-card"
			>
				<strong class="cache-bucket-title">{{ copy.technical.downloadingFilesHeading }}</strong>
				<p v-if="currentDownloadFile" class="current-download-line">
					{{ formatText(copy.technical.currentFileLabel, {file: currentDownloadFile}) }}
				</p>
				<ul class="cache-file-list">
					<li
						v-for="fileUrl in downloadedFileUrls"
						:key="`dl-${fileUrl}`"
						class="cache-file-row"
					>
						<code class="cache-file-path">{{ fileUrl }}</code>
					</li>
				</ul>
			</div>

			<strong class="cache-bucket-title">{{ copy.technical.cachedBucketsHeading }}</strong>
			<p v-if="cacheBuckets.length === 0" class="section-summary">
				{{ copy.technical.cacheEmptyLabel }}
			</p>
			<div
				v-for="bucket in cacheBuckets"
				:key="bucket.cacheName"
				class="cache-bucket-card"
			>
				<div class="cache-bucket-header">
					<strong class="cache-bucket-name">
						{{ bucket.cacheName }} ({{ bucket.urls.length }})
					</strong>
					<button
						type="button"
						class="cache-delete-bucket-action"
						@click="deleteCacheBucket(bucket.cacheName)"
					>
						{{ copy.technical.deleteBucketAction }}
					</button>
				</div>
				<ul class="cache-file-list">
					<li
						v-for="fileUrl in bucket.urls"
						:key="`${bucket.cacheName}-${fileUrl}`"
						class="cache-file-row"
					>
						<code class="cache-file-path">{{ fileUrl }}</code>
						<button
							type="button"
							class="cache-remove-file-action"
							:aria-label="formatText(copy.technical.removeCachedFileAria, {file: fileUrl})"
							@click="removeCachedFile(bucket.cacheName, fileUrl)"
						>
							✕
						</button>
					</li>
				</ul>
			</div>
		</div>
	</section>

	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.linksHeading }}</h3>
		<ul v-if="isTechnicalUnlocked" class="tech-links-list">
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
			<ActionTrigger variant="outline" @activate="emit('requestUnlockTechnical')">
				{{ copy.technical.unlockLinksAction }}
			</ActionTrigger>
		</div>
	</section>

	<section class="help-section">
		<h3 class="section-heading">{{ copy.technical.resetHeading }}</h3>
		<div v-if="isTechnicalUnlocked" class="reset-actions-row">
			<ActionTrigger
				variant="secondary"
				:disabled="completedResets.has('scores')"
				@activate="clearSavedScores"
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
				@activate="restoreDefaultSettings"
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
				@activate="wipeAllLocalData"
			>
				{{
					completedResets.has('all')
						? copy.technical.resetDoneLabel
						: copy.technical.resetAllAction
				}}
			</ActionTrigger>
		</div>
		<div v-else class="locked-links-row">
			<p class="section-summary">{{ copy.technical.resetLockedHint }}</p>
			<ActionTrigger variant="outline" @activate="emit('requestUnlockTechnical')">
				{{ copy.technical.unlockResetAction }}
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
	background: var(--color-accent-primary-soft);
	color: var(--color-accent-primary-dark);
}

.tech-badge.is-ready {
	background: #dcfce7;
	color: #15803d;
}

.tech-badge.is-offline-muted {
	background: var(--color-border-subtle);
	color: var(--color-text-secondary);
}

.tech-badge.is-update-available {
	background: #fef3c7;
	color: #b45309;
}

.update-progress-block {
	display: flex;
	flex-direction: column;
	gap: 0.35rem;
	margin-top: 0.2rem;
}

.update-progress-labels {
	display: flex;
	justify-content: space-between;
	gap: 0.5rem;
	font-size: 0.84rem;
	color: var(--color-text-secondary);
}

.update-progress-track {
	width: 100%;
	height: 0.65rem;
	border-radius: 999px;
	background: var(--color-border-subtle);
	overflow: hidden;
}

.update-progress-fill {
	height: 100%;
	border-radius: 999px;
	background: var(--color-accent-primary);
	transition: width 160ms ease;
}

.update-actions-row {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	margin-top: 0.25rem;
}

.cache-details-panel {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	margin-top: 0.35rem;
}

.cache-bucket-card {
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	padding: 0.6rem 0.75rem;
	border-radius: 0.65rem;
	background: var(--color-surface-primary);
	border: 1px solid var(--color-border-control);
}

.cache-bucket-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
}

.cache-bucket-title,
.cache-bucket-name {
	font-size: 0.82rem;
	font-weight: 700;
	color: var(--color-accent-primary-dark);
	word-break: break-all;
}

.current-download-line {
	margin: 0;
	font-size: 0.78rem;
	font-weight: 600;
	color: #b45309;
	word-break: break-all;
}

.cache-file-list {
	list-style: none;
	margin: 0;
	padding: 0;
	max-height: 11rem;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
}

.cache-file-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
	padding: 0.25rem 0.45rem;
	border-radius: 0.45rem;
	background: var(--color-surface-subtle);
}

.cache-file-path {
	font-size: 0.74rem;
	color: var(--color-text-secondary);
	word-break: break-all;
}

.cache-delete-bucket-action {
	flex-shrink: 0;
	padding: 0.2rem 0.55rem;
	border: 1px solid #fca5a5;
	border-radius: 0.45rem;
	background: #fef2f2;
	color: var(--color-accent-danger);
	font-size: 0.74rem;
	font-weight: 700;
	cursor: pointer;
}

.cache-remove-file-action {
	flex-shrink: 0;
	width: 1.45rem;
	height: 1.45rem;
	border: none;
	border-radius: 0.35rem;
	background: var(--color-border-subtle);
	color: var(--color-text-secondary);
	font-size: 0.72rem;
	font-weight: 800;
	cursor: pointer;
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
	background: var(--color-surface-primary);
	border: 1px solid var(--color-border-control);
	color: var(--color-accent-primary-dark);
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
	background: var(--color-surface-primary);
	border: 1px solid var(--color-border-subtle);
}

.storage-entry-key {
	display: block;
	font-size: 0.8rem;
	font-weight: 700;
	color: var(--color-accent-primary-dark);
	margin-bottom: 0.25rem;
}

.storage-entry-json {
	margin: 0;
	font-size: 0.76rem;
	line-height: 1.35;
	color: var(--color-text-secondary);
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
