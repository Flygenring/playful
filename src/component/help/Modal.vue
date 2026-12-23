<script setup lang="ts">
import {computed, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ParentalGate from '@/component/ParentalGate.vue'
import {useLocale} from '@/composable/useLocale'
import {SUPPORTED_LOCALES} from '@/constant/defaultSettings'
import {DANISH_DICTIONARY} from '@/locale/da-DK'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import type {LocaleDictionary, SupportedLocale} from '@/type/locale'
import TabAbout from './TabAbout.vue'
import TabGames from './TabGames.vue'
import TabHelp from './TabHelp.vue'
import TabTechnical from './TabTechnical.vue'

type HelpTabKey = 'about' | 'help' | 'games' | 'technical'

const HELP_TABS: ReadonlyArray<HelpTabKey> = Array.of('about', 'help', 'games', 'technical')

const emit = defineEmits<{
	closed: []
}>()

const {activeLocale} = useLocale()

/**
 * Local preview locale so users can read the guide in another language
 * without altering the persistent parental language setting.
 */
const previewLocale = ref<SupportedLocale>(activeLocale.value)
const activeTab = ref<HelpTabKey>('about')
const areExternalLinksUnlocked = ref(false)
const isLinksGateOpen = ref(false)

const previewDictionary = computed<LocaleDictionary>(() =>
	previewLocale.value === 'da-DK' ? DANISH_DICTIONARY : ENGLISH_BRITISH_DICTIONARY,
)

const helpCopy = computed(() => previewDictionary.value.views.help)

function formatCompactLocale(localeCode: SupportedLocale): string {
	return localeCode === 'da-DK' ? 'DA' : 'EN'
}

function unlockExternalLinks(): void {
	isLinksGateOpen.value = false
	areExternalLinksUnlocked.value = true
}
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
			<TabAbout v-if="activeTab === 'about'" :copy="helpCopy"/>
			<TabHelp v-else-if="activeTab === 'help'" :copy="helpCopy"/>
			<TabGames
				v-else-if="activeTab === 'games'"
				:copy="helpCopy"
				:preview-locale="previewLocale"
			/>
			<TabTechnical
				v-else
				:copy="helpCopy"
				:are-external-links-unlocked="areExternalLinksUnlocked"
				@request-unlock-links="isLinksGateOpen = true"
			/>
		</div>

		<ParentalGate
			v-if="isLinksGateOpen"
			@unlocked="unlockExternalLinks"
			@cancelled="isLinksGateOpen = false"
		/>
	</ModalBase>
</template>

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

@media (max-width: 520px) {
	.help-tabs {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}
</style>
