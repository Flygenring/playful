import { createRouter, createWebHashHistory, createMemoryHistory } from 'vue-router'
import { routes } from './routes'

export function createAppRouter(isTest = false) {
	return createRouter({
		history: isTest ? createMemoryHistory() : createWebHashHistory(),
		routes,
	})
}

const router = createAppRouter()

export default router
