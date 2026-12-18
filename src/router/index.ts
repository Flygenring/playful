import { createRouter, createWebHashHistory, createMemoryHistory } from 'vue-router'
import { APP_ROUTES } from './routes'

export function createAppRouter(isTest = false) {
	return createRouter({
		history: isTest ? createMemoryHistory() : createWebHashHistory(),
		routes: APP_ROUTES,
	})
}

const router = createAppRouter()

export default router
