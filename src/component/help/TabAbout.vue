<script setup lang="ts">
import type {LocaleDictionary} from '@/type/locale'

defineProps<{
	copy: LocaleDictionary['views']['help']
}>()
</script>

<template>
	<section class="help-section">
		<h3 class="section-heading">{{ copy.features.heading }}</h3>
		<ul class="detail-list">
			<li v-for="(feature, index) in copy.features.items" :key="index">
				{{ feature }}
			</li>
		</ul>
	</section>

	<section class="help-section">
		<h3 class="section-heading">{{ copy.howToUse.heading }}</h3>
		<ul class="detail-list">
			<li v-for="(instruction, index) in copy.howToUse.items" :key="index">
				{{ instruction }}
			</li>
		</ul>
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

.detail-list {
	margin: 0;
	padding-left: 1.2rem;
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	font-size: 0.92rem;
	line-height: 1.45;
	color: var(--color-text-secondary);
}
</style>
