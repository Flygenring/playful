import type { RouteRecordRaw } from 'vue-router'

export const ROUTE_NAMES = {
	home: 'home',
	game: 'game'
}

export const APP_ROUTES: Array<RouteRecordRaw> = Array.of(
	{
		path: '/',
		name: ROUTE_NAMES.home,
		component: () => import('@/views/Home.vue'),
	},
	{
		path: '/game/:gameId',
		name: ROUTE_NAMES.game,
		component: () => import('@/views/Game.vue'),
		props: true,
	},
	{
		// Catch-all fallback to homescreen
		path: '/:pathMatch(.*)*',
		redirect: {name: ROUTE_NAMES.home},
	},
)
