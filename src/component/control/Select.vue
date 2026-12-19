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
	<label class="setting-row">
		<span class="setting-copy">
			<span class="setting-title">{{ title }}</span>
			<span v-if="description" class="setting-description">{{ description }}</span>
		</span>
		<select v-model="selectedValue" class="setting-select">
			<option v-for="option in options" :key="String(option)" :value="option">
				{{ formatOption ? formatOption(option) : option }}
			</option>
		</select>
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

.control-select {
	min-height: 2.5rem;
	padding: 0 0.85rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.65rem;
	background: #ffffff;
	color: #0f172a;
	font-size: 0.94rem;
	font-weight: 700;
	cursor: pointer;
}
</style>
