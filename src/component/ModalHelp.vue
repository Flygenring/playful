<script setup lang="ts">
import {computed, ref} from 'vue'
import ModalBase from '@/component/ModalBase.vue'
import ActionTrigger from '@/component/control/ActionTrigger.vue'
import PillSwitch from '@/component/control/PillSwitch.vue'
import {useLocale} from '@/composable/useLocale'
import {SUPPORTED_LOCALES} from '@/constant/defaultSettings'
import {REGISTERED_GAMES} from '@/game/registry'
import {DANISH_DICTIONARY} from '@/locale/da-DK'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import type {LocaleDictionary, SupportedLocale} from '@/type/locale'

const emit = defineEmits<{
	closed: []
}>()

const {activeLocale, resolveGameTitle, resolveGameDescription} = useLocale()

/**
 * Local preview locale so users can read the guide in another language
 * without altering the persistent parental language setting.
 */
const previewLocale = ref<SupportedLocale>(activeLocale.value)

const previewDictionary = computed<LocaleDictionary>(() =>
	previewLocale.value === 'da-DK' ? DANISH_DICTIONARY : ENGLISH_BRITISH_DICTIONARY,
)

const gameSummaries = computed(() =>
	REGISTERED_GAMES.map((game) => ({
		id: game.id,
		title: resolveGameTitle(game.id, previewLocale.value),
		description: resolveGameDescription(game.id, previewLocale.value),
	})),
)

function formatLanguageOption(localeCode: SupportedLocale): string {
	return previewDictionary.value.parental.settings.language.options[localeCode]
}
</script>

<template>
	<ModalBase
		class="help-overlay"
		max-width="34rem"
		:aria-label="previewDictionary.user.help.title"
		@closed="emit('closed')"
	>
		<header class="help-header">
			<h2 class="help-title">{{ previewDictionary.user.help.title }}</h2>
		</header>

		<div class="help-body">
			<PillSwitch
				v-model="previewLocale"
				:title="previewDictionary.user.help.languageLabel"
				:options="SUPPORTED_LOCALES"
				:format-option="formatLanguageOption"
			/>

			<section class="help-section">
				<h3 class="section-heading">{{ previewDictionary.user.help.howToUse.heading }}</h3>
				<ul class="detail-list">
					<li v-for="(instruction, index) in previewDictionary.user.help.howToUse.items" :key="index">
						{{ instruction }}
					</li>
				</ul>
			</section>

			<section class="help-section">
				<h3 class="section-heading">{{ previewDictionary.user.help.features.heading }}</h3>
				<ul class="detail-list">
					<li v-for="(feature, index) in previewDictionary.user.help.features.items" :key="index">
						{{ feature }}
					</li>
				</ul>
			</section>

			<section class="help-section">
				<h3 class="section-heading">{{ previewDictionary.user.help.games.heading }}</h3>
				<ul class="games-list">
					<li v-for="game in gameSummaries" :key="game.id" class="game-summary-item">
						<strong class="game-summary-title">{{ game.title }}</strong>
						<span class="game-summary-description">{{ game.description }}</span>
					</li>
				</ul>
			</section>
		</div>

		<footer class="help-footer">
			<ActionTrigger @activate="emit('closed')">
				{{ previewDictionary.user.help.close }}
			</ActionTrigger>
		</footer>
	</ModalBase>
</template>

<style scoped>
.help-overlay {
	font-family: var(--font-family-utility), system-ui;
	font-size: var(--font-size-utility);
	letter-spacing: normal;
}

.help-header {
	text-align: center;
}

.help-title {
	margin: 0;
	font-size: 1.4rem;
	font-weight: 800;
	color: #0f172a;
}

.help-body {
	display: flex;
	flex-direction: column;
	gap: 1.1rem;
	overflow-y: auto;
	padding-right: 0.2rem;
	user-select: text;
	-webkit-user-select: text;
}

.help-section {
	display: flex;
	flex-direction: column;
	gap: 0.45rem;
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

.games-list {
	list-style: none;
	padding-left: 0;
	gap: 0.6rem;
}

.game-summary-item {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.game-summary-title {
	font-size: 0.96rem;
	color: #0f172a;
}

.game-summary-description {
	font-size: 0.88rem;
	color: #475569;
}

.help-footer {
	display: flex;
	justify-content: flex-end;
}
</style>
