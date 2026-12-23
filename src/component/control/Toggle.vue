<script setup lang="ts">
defineProps<{
	title: string
	description?: string
}>()

const checked = defineModel<boolean>({required: true})
</script>

<template>
	<label class="control-row">
		<span class="control-title">{{ title }}</span>
		<input v-model="checked" type="checkbox" class="control-checkbox"/>
		<span v-if="description" class="control-description">{{ description }}</span>
	</label>
</template>

<style scoped>
.control-row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	align-items: center;
	gap: 0.2rem 0.75rem;
	padding: 0.55rem 0;
	border-bottom: 1px solid #e2e8f0;
	cursor: pointer;
}

.control-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.control-title {
	font-size: 0.94rem;
	font-weight: 700;
	color: #0f172a;
}

.control-description {
	grid-column: 1 / -1;
	font-size: 0.8rem;
	line-height: 1.32;
	color: #64748b;
}

.control-checkbox {
	justify-self: end;
	width: 1.25rem;
	height: 1.25rem;
	margin: 0;
	accent-color: #0284c7;
	cursor: pointer;
}
</style>
