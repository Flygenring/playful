<script setup lang="ts">
import {computed} from 'vue'
import {RouterView} from 'vue-router'
import {CALM_PASTEL_THEME} from '@/constant/color/theme'

const interfaceThemeVariables = computed(() => {
	const palette = CALM_PASTEL_THEME.interface
	return {
		'--color-surface-primary': palette.surfacePrimary,
		'--color-surface-secondary': palette.surfaceSecondary,
		'--color-surface-subtle': palette.surfaceSubtle,
		'--color-border-subtle': palette.borderSubtle,
		'--color-border-control': palette.borderControl,
		'--color-text-primary': palette.textPrimary,
		'--color-text-secondary': palette.textSecondary,
		'--color-text-muted': palette.textMuted,
		'--color-accent-primary': palette.accentPrimary,
		'--color-accent-primary-dark': palette.accentPrimaryDark,
		'--color-accent-primary-soft': palette.accentPrimarySoft,
		'--color-accent-success': palette.accentSuccess,
		'--color-accent-warning': palette.accentWarning,
		'--color-accent-danger': palette.accentDanger,
		'--color-overlay-backdrop': palette.overlayBackdrop,
	}
})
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
