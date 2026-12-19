<script setup lang="ts" generic="Value extends string | number">
defineProps<{
	title: string
	description?: string
	options: ReadonlyArray<Value>
	formatOption?: (value: Value) => string
}>()

const selectedValue = defineModel<Value>({required: true})
</script>

<template>
	<div class="pill-block">
		<div class="pill-copy">
			<span class="pill-title">{{ title }}</span>
			<span v-if="description" class="pill-description">{{ description }}</span>
		</div>
		<div class="pill-group" role="radiogroup">
			<button
				v-for="option in options"
				:key="String(option)"
				type="button"
				role="radio"
				class="pill-option"
				:aria-checked="selectedValue === option"
				:class="{'is-selected': selectedValue === option}"
				@click="selectedValue = option"
			>
				{{ formatOption ? formatOption(option) : option }}
			</button>
		</div>
	</div>
</template>

<style scoped>
.pill-block {
	display: flex;
	flex-direction: column;
	gap: 0.55rem;
	padding: 0.7rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
}

.pill-copy {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.pill-title {
	font-size: 0.96rem;
	font-weight: 700;
	color: #0f172a;
}

.pill-description {
	font-size: 0.82rem;
	line-height: 1.3;
	color: #64748b;
}

.pill-group {
	display: flex;
	flex-wrap: wrap;
	gap: 0.35rem;
	padding: 0.25rem;
	border-radius: 999px;
	background: #e2e8f0;
}

.pill-option {
	flex: 1 1 0;
	min-width: 3.5rem;
	padding: 0.45rem 0.55rem;
	border: none;
	border-radius: 999px;
	background: transparent;
	color: #475569;
	font-size: 0.84rem;
	font-weight: 800;
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease;
}

.pill-option.is-selected {
	background: #0284c7;
	color: #ffffff;
}
</style>
