<script setup lang="ts">
import {computed, ref} from 'vue'
import ModalBase from '@/component/modal/ModalBase.vue'
import ParentalGate from '@/component/modal/ParentalGate.vue'
import {useLocale} from '@/composable/state/useLocale'
import {useServiceWorkerUpdate} from '@/composable/session/useServiceWorkerUpdate'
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
const {isUpdateAvailable} = useServiceWorkerUpdate()

/**
 * Local preview locale so users can read the guide in another language
 * without altering the persistent parental language setting.
 */
const previewLocale = ref<SupportedLocale>(activeLocale.value)
const activeTab = ref<HelpTabKey>('about')
const isTechnicalUnlocked = ref(false)
const isTechnicalGateOpen = ref(false)

const previewDictionary = computed<LocaleDictionary>(() =>
	previewLocale.value === 'da-DK' ? DANISH_DICTIONARY : ENGLISH_BRITISH_DICTIONARY,
)

const helpCopy = computed(() => previewDictionary.value.views.help)

function formatCompactLocale(localeCode: SupportedLocale): string {
	return localeCode === 'da-DK' ? 'DA' : 'EN'
}

function unlockTechnicalActions(): void {
	isTechnicalGateOpen.value = false
	isTechnicalUnlocked.value = true
}
</script>

<template>
	<ModalBase
		class="help-overlay utility-modal"
		max-width="34rem"
		:title="helpCopy.title"
		:close-aria-text="helpCopy.close"
		@closed="emit('closed')"
	>
		<template #header-extra>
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
		</template>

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
				<span
					v-if="tabKey === 'technical' && isUpdateAvailable"
					class="tab-update-dot"
					aria-hidden="true"
				/>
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
				:is-technical-unlocked="isTechnicalUnlocked"
				@request-unlock-technical="isTechnicalGateOpen = true"
			/>
		</div>

		<ParentalGate
			v-if="isTechnicalGateOpen"
			@unlocked="unlockTechnicalActions"
			@cancelled="isTechnicalGateOpen = false"
		/>
	</ModalBase>
</template>

<style scoped>
.compact-locale-switch {
	flex-shrink: 0;
	display: inline-flex;
	gap: 0.2rem;
	padding: 0.2rem;
	border-radius: 999px;
	background: var(--color-border-subtle);
}

.locale-pill {
	min-width: 2.3rem;
	padding: 0.3rem 0.55rem;
	border: none;
	border-radius: 999px;
	background: transparent;
	color: var(--color-text-secondary);
	font-size: 0.78rem;
	font-weight: 800;
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease;
}

.locale-pill.is-selected {
	background: var(--color-accent-primary);
	color: var(--color-surface-primary);
}

.help-tabs {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 0.3rem;
	padding: 0.25rem;
	border-radius: 0.85rem;
	background: var(--color-border-subtle);
}

.help-tab {
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.35rem;
	min-height: 2.4rem;
	padding: 0.35rem 0.45rem;
	border: none;
	border-radius: 0.65rem;
	background: transparent;
	color: var(--color-text-secondary);
	font-size: 0.84rem;
	font-weight: 800;
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

.help-tab.is-active {
	background: var(--color-surface-primary);
	color: var(--color-accent-primary-dark);
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.tab-update-dot {
	flex-shrink: 0;
	width: 0.55rem;
	height: 0.55rem;
	border-radius: 999px;
	background: var(--color-accent-warning);
	box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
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
