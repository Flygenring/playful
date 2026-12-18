import type { RouteRecordRaw } from 'vue-router'

export const ROUTE_NAME_HOME = 'home'
export const ROUTE_NAME_GAME = 'game'

export const APP_ROUTES: Array<RouteRecordRaw> = Array.of(
	{
		path: '/',
		name: ROUTE_NAME_HOME,
		component: () => import('@/views/Home.vue'),
	},
	{
		path: '/game/:gameId',
		name: ROUTE_NAME_GAME,
		component: () => import('@/views/Game.vue'),
		props: true,
	},
	{
		// Catch-all fallback to homescreen
		path: '/:pathMatch(.*)*',
		redirect: { name: ROUTE_NAME_HOME },
	},
)
