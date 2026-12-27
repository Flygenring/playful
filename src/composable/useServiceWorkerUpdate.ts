import {computed, ref} from 'vue'

export type ServiceWorkerUpdateStatus =
	| 'unsupported'
	| 'checking'
	| 'up-to-date'
	| 'downloading'
	| 'ready'
	| 'error'

interface ServiceWorkerUpdateMessage {
	readonly type?: string
	readonly version?: string
	readonly loaded?: number
	readonly total?: number
}

const currentVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'
const status = ref<ServiceWorkerUpdateStatus>('checking')
const availableVersion = ref<string | null>(null)
const downloadedFiles = ref(0)
const totalFiles = ref(0)

let activeRegistration: ServiceWorkerRegistration | null = null
let isInitialized = false
let isReloadingForUpdate = false

function attachInstallingWorker(worker: ServiceWorker | null): void {
	if(!worker) {
		return
	}
	status.value = 'downloading'
	worker.postMessage({type: 'GET_SW_VERSION'})

	worker.addEventListener('statechange', () => {
		if(worker.state === 'installed' && navigator.serviceWorker.controller) {
			status.value = 'ready'
			if(totalFiles.value > 0) {
				downloadedFiles.value = totalFiles.value
			}
		} else if(worker.state === 'redundant' && status.value === 'downloading') {
			status.value = 'error'
		}
	})
}

function handleServiceWorkerMessage(event: MessageEvent<ServiceWorkerUpdateMessage>): void {
	const data = event.data
	if(!data || typeof data !== 'object') {
		return
	}
	if(data.type === 'SW_VERSION_INFO' && typeof data.version === 'string') {
		availableVersion.value = data.version
	} else if(data.type === 'SW_UPDATE_PROGRESS') {
		if(typeof data.version === 'string') {
			availableVersion.value = data.version
		}
		if(typeof data.loaded === 'number') {
			downloadedFiles.value = data.loaded
		}
		if(typeof data.total === 'number') {
			totalFiles.value = data.total
		}
		if(status.value !== 'ready') {
			status.value = 'downloading'
		}
	}
}

function syncRegistrationState(registration: ServiceWorkerRegistration): void {
	activeRegistration = registration

	if(registration.waiting) {
		status.value = 'ready'
		registration.waiting.postMessage({type: 'GET_SW_VERSION'})
		return
	}

	if(registration.installing) {
		attachInstallingWorker(registration.installing)
		return
	}

	if(registration.active || navigator.serviceWorker.controller) {
		status.value = 'up-to-date'
	} else {
		status.value = 'unsupported'
	}
}

export async function initializeServiceWorkerTracking(scriptUrl = './worker.js'): Promise<void> {
	if(typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
		status.value = 'unsupported'
		return
	}

	if(!isInitialized) {
		isInitialized = true
		navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage)
		navigator.serviceWorker.addEventListener('controllerchange', () => {
			if(isReloadingForUpdate) {
				window.location.reload()
			}
		})
	}

	try {
		const registration = await navigator.serviceWorker.register(scriptUrl)
		syncRegistrationState(registration)
		registration.addEventListener('updatefound', () => {
			attachInstallingWorker(registration.installing)
		})
	} catch {
		status.value = 'unsupported'
	}
}

export function useServiceWorkerUpdate() {
	const progressPercent = computed(() => {
		if(status.value === 'ready') {
			return 100
		}
		if(totalFiles.value <= 0) {
			return 0
		}
		return Math.min(100, Math.round((downloadedFiles.value / totalFiles.value) * 100))
	})

	const isUpdateAvailable = computed(
		() => status.value === 'downloading' || status.value === 'ready',
	)

	async function checkForUpdates(): Promise<void> {
		if(!activeRegistration) {
			await initializeServiceWorkerTracking()
			return
		}
		if(status.value !== 'downloading' && status.value !== 'ready') {
			status.value = 'checking'
		}
		try {
			await activeRegistration.update()
			syncRegistrationState(activeRegistration)
		} catch {
			if(status.value === 'checking') {
				status.value = activeRegistration.active ? 'up-to-date' : 'error'
			}
		}
	}

	function applyUpdateAndReload(): void {
		const waitingWorker = activeRegistration?.waiting
		if(!waitingWorker) {
			window.location.reload()
			return
		}
		isReloadingForUpdate = true
		waitingWorker.postMessage({type: 'SKIP_WAITING'})
	}

	return {
		currentVersion,
		availableVersion,
		status,
		downloadedFiles,
		totalFiles,
		progressPercent,
		isUpdateAvailable,
		checkForUpdates,
		applyUpdateAndReload,
	}
}
