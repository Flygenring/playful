<script setup lang="ts">
import type {LocaleDictionary} from '@/type/locale'

defineProps<{
	copy: LocaleDictionary['views']['help']
}>()
</script>

<template>
	<section class="help-section">
		<h3 class="section-heading">{{ copy.install.title }}</h3>
		<p class="section-summary">{{ copy.install.summary }}</p>
		<dl class="platform-list">
			<div
				v-for="platform in copy.install.platforms"
				:key="platform.name"
				class="platform-item"
			>
				<dt class="platform-name">{{ platform.name }}</dt>
				<dd class="platform-steps">{{ platform.steps }}</dd>
			</div>
		</dl>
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
</style>
