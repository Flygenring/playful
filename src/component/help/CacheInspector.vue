<script setup lang="ts">
import {useLocale} from '@/composable/state/useLocale'
import type {CacheBucketSummary} from '@/engine/serviceWorkerCache'
import type {ServiceWorkerUpdateStatus} from '@/composable/session/useServiceWorkerUpdate'
import type {LocaleDictionary} from '@/type/locale'

defineProps<{
	copy: LocaleDictionary['views']['help']
	updateStatus: ServiceWorkerUpdateStatus
	currentDownloadFile: string | null
	downloadedFileUrls: ReadonlyArray<string>
	cacheBuckets: ReadonlyArray<CacheBucketSummary>
}>()

const emit = defineEmits<{
	deleteBucket: [cacheName: string]
	removeFile: [cacheName: string, fileUrl: string]
}>()

const {formatText} = useLocale()
</script>

<template>
	<div class="cache-details-panel">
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
					@click="emit('deleteBucket', bucket.cacheName)"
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
						@click="emit('removeFile', bucket.cacheName, fileUrl)"
					>
						✕
					</button>
				</li>
			</ul>
		</div>
	</div>
</template>

<style scoped>
.section-summary {
	margin: 0;
	font-size: 0.9rem;
	line-height: 1.4;
	color: var(--color-text-secondary);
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
</style>
