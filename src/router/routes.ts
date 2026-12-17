import type { RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/Home.vue';

export const routes: RouteRecordRaw[] = [
	{
		path: '/',
		name: 'home',
		component: HomeView,
	},
	{
		// Catch-all fallback to homescreen
		path: '/:pathMatch(.*)*',
		name: 'not-found',
		redirect: { name: 'home' },
	},
]
