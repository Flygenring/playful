<script setup lang="ts">
import {ref} from 'vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import {useLocale} from '@/composable/state/useLocale'
import type {StoredDataEntry} from '@/engine/storage'
import type {LocaleDictionary} from '@/type/locale'

defineProps<{
	copy: LocaleDictionary['views']['help']
	storedEntries: ReadonlyArray<StoredDataEntry>
}>()

const emit = defineEmits<{
	refresh: []
}>()

const {formatText} = useLocale()
const isStorageViewerOpen = ref(false)

function toggleStorageViewer(): void {
	emit('refresh')
	isStorageViewerOpen.value = !isStorageViewerOpen.value
}
</script>

<template>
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

.storage-header-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	flex-wrap: wrap;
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
</style>
