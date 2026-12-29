<script setup lang="ts">
import {computed} from 'vue'
import {RouterView} from 'vue-router'
import {CALM_PASTEL_THEME} from '@/constant/color/theme'
import {buildCssVariables} from '@/engine/styleVariables'

const interfaceThemeVariables = computed(() =>
	buildCssVariables('color', {...CALM_PASTEL_THEME.interface}),
)
</script>

<template>
	<main :style="interfaceThemeVariables">
		<RouterView />
	</main>
</template>

<style scoped>
main {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
