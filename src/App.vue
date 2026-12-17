<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
	<main>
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
