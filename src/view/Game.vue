<script setup lang="ts">
import {computed, defineAsyncComponent} from 'vue'
import GameHud from '@/component/GameHud.vue'
import {useLocale} from '@/composable/state/useLocale'
import {findRegisteredGame} from '@/game/registry'

const props = defineProps<{
	gameId: string
}>()

const {messages} = useLocale()

const activeGame = computed(() => findRegisteredGame(props.gameId))
const activeGameComponent = computed(() =>
	activeGame.value ? defineAsyncComponent(activeGame.value.component) : null,
)
</script>

<template>
	<component :is="activeGameComponent" v-if="activeGameComponent" :game-id="gameId"/>
	<GameHud v-else :game-id="gameId">
		<p>{{ messages.views.game.missing }}</p>
	</GameHud>
</template>
