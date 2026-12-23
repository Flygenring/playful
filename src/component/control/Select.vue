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
	<label class="control-row">
		<span class="control-title">{{ title }}</span>
		<select v-model="selectedValue" class="control-select">
			<option v-for="option in options" :key="String(option)" :value="option">
				{{ formatOption ? formatOption(option) : option }}
			</option>
		</select>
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

.control-select {
	justify-self: end;
	max-width: 13.5rem;
	min-height: 2.15rem;
	padding: 0 0.65rem;
	border: 1.5px solid #cbd5e1;
	border-radius: 0.55rem;
	background: #ffffff;
	color: #0f172a;
	font-size: 0.88rem;
	font-weight: 700;
	cursor: pointer;
}
</style>
