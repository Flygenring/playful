<script setup lang="ts">
defineProps<{
	title: string
	description?: string
}>()

const checked = defineModel<boolean>({required: true})
</script>

<template>
	<label class="control-row">
		<span class="control-copy">
			<span class="control-title">{{ title }}</span>
			<span v-if="description" class="control-description">{{ description }}</span>
		</span>
		<input v-model="checked" type="checkbox" class="control-checkbox"/>
	</label>
</template>

<style scoped>
.control-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.9rem;
	padding: 0.7rem 0.9rem;
	border-radius: 0.85rem;
	background: #f8fafc;
	cursor: pointer;
}

.control-copy {
	display: flex;
	flex-direction: column;
	gap: 0.15rem;
}

.control-title {
	font-size: 0.96rem;
	font-weight: 700;
	color: #0f172a;
}

.control-description {
	font-size: 0.82rem;
	line-height: 1.3;
	color: #64748b;
}

.control-checkbox {
	flex-shrink: 0;
	width: 1.4rem;
	height: 1.4rem;
	accent-color: #0284c7;
	cursor: pointer;
}
</style>
