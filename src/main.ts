import {createApp} from 'vue'
import '@/style/base.css'
import {initializeServiceWorkerTracking} from '@/composable/session/useServiceWorkerUpdate.ts'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)
app.mount('#app')

if('serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		void initializeServiceWorkerTracking('./worker.js')
	})
}
