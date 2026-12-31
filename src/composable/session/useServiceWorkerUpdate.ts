import {computed, ref} from 'vue'
import {useParentalSettings} from './useParentalSettings.ts'

export type ServiceWorkerUpdateStatus =
	| 'unsupported'
	| 'checking'
	| 'up-to-date'
	| 'available'
	| 'downloading'
	| 'ready'
	| 'error'

export interface CacheBucketSummary {
	readonly cacheName: string
	readonly urls: ReadonlyArray<string>
}

interface ServiceWorkerUpdateMessage {
	readonly type?: string
	readonly version?: string
	readonly currentFile?: string | null
	readonly loaded?: number
	readonly total?: number
}

const OFFLINE_CACHE_PREFIX = 'playful-offline-'
const currentVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'
const status = ref<ServiceWorkerUpdateStatus>('checking')
const availableVersion = ref<string | null>(null)
const currentDownloadFile = ref<string | null>(null)
const downloadedFileUrls = ref<Array<string>>(new Array<string>())
const downloadedFiles = ref(0)
const totalFiles = ref(0)
const cacheBuckets = ref<Array<CacheBucketSummary>>(new Array<CacheBucketSummary>())

let activeRegistration: ServiceWorkerRegistration | null = null
let activeScriptUrl = './worker.js'
let isInitialized = false
let isReloadingForUpdate = false

async function refreshCacheBuckets(): Promise<void> {
	if(typeof window === 'undefined' || !('caches' in window)) {
		cacheBuckets.value = new Array<CacheBucketSummary>()
		return
	}
	try {
		const keys = await window.caches.keys()
		const relevantKeys = keys.filter((key) => key.startsWith(OFFLINE_CACHE_PREFIX)).sort()
		const summaries = new Array<CacheBucketSummary>()
		for(const cacheName of relevantKeys) {
			const cache = await window.caches.open(cacheName)
			const requests = await cache.keys()
			const urls = requests
				.map((request) => {
					try {
						const parsed = new URL(request.url)
						return parsed.pathname
					} catch {
						return request.url
					}
				})
				.sort()
			summaries.push({cacheName, urls})
		}
		cacheBuckets.value = summaries
	} catch {
		cacheBuckets.value = new Array<CacheBucketSummary>()
	}
}

function attachInstallingWorker(worker: ServiceWorker | null): void {
	if(!worker) {
		return
	}
	status.value = 'downloading'
	currentDownloadFile.value = null
	downloadedFileUrls.value = new Array<string>()
	worker.postMessage({type: 'GET_SW_VERSION'})

	worker.addEventListener('statechange', () => {
		if(worker.state === 'installed' && navigator.serviceWorker.controller) {
			status.value = 'ready'
			currentDownloadFile.value = null
			if(totalFiles.value > 0) {
				downloadedFiles.value = totalFiles.value
			}
			void refreshCacheBuckets()
		} else if(worker.state === 'redundant' && status.value === 'downloading') {
			status.value = 'error'
			currentDownloadFile.value = null
		}
	})
}

function processWorkerMessage(event: MessageEvent<ServiceWorkerUpdateMessage>): void {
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
		if(typeof data.currentFile === 'string') {
			currentDownloadFile.value = data.currentFile
			if(!downloadedFileUrls.value.includes(data.currentFile)) {
				downloadedFileUrls.value = downloadedFileUrls.value.concat(data.currentFile)
			}
		} else if(data.currentFile === null) {
			currentDownloadFile.value = null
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
		void refreshCacheBuckets()
	}
}

function syncRegistrationState(registration: ServiceWorkerRegistration): void {
	activeRegistration = registration

	if(registration.waiting) {
		status.value = 'ready'
		registration.waiting.postMessage({type: 'GET_SW_VERSION'})
		void refreshCacheBuckets()
		return
	}

	if(registration.installing) {
		attachInstallingWorker(registration.installing)
		return
	}

	if(registration.active || navigator.serviceWorker.controller) {
		if(status.value !== 'available') {
			status.value = 'up-to-date'
		}
		void refreshCacheBuckets()
	} else {
		status.value = 'unsupported'
	}
}

async function probeRemoteWorkerVersion(scriptUrl: string): Promise<string | null> {
	if(typeof fetch === 'undefined') {
		return null
	}
	try {
		const response = await fetch(scriptUrl, {cache: 'no-store'})
		if(!response.ok) {
			return null
		}
		const source = await response.text()
		const match = /PLAYFUL_SW_VERSION:\s*([^\s*]+)/.exec(source)
		return match?.[1] ?? null
	} catch {
		return null
	}
}

async function registerAndDownloadWorker(scriptUrl: string): Promise<void> {
	const registration = await navigator.serviceWorker.register(scriptUrl)
	syncRegistrationState(registration)
	registration.addEventListener('updatefound', () => {
		attachInstallingWorker(registration.installing)
	})
}

export async function initializeServiceWorkerTracking(scriptUrl = './worker.js'): Promise<void> {
	activeScriptUrl = scriptUrl
	if(typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) {
		status.value = 'unsupported'
		return
	}

	if(!isInitialized) {
		isInitialized = true
		navigator.serviceWorker.addEventListener('message', processWorkerMessage)
		navigator.serviceWorker.addEventListener('controllerchange', () => {
			if(isReloadingForUpdate) {
				window.location.reload()
			}
		})
	}

	const {settings} = useParentalSettings()
	if(!settings.autoUpdateEnabled) {
		try {
			const existing = await navigator.serviceWorker.getRegistration?.(scriptUrl)
			if(existing) {
				syncRegistrationState(existing)
			}
		} catch {
			// Ignore lookup errors
		}
		const remoteVersion = await probeRemoteWorkerVersion(scriptUrl)
		if(remoteVersion && remoteVersion !== currentVersion && status.value !== 'ready' && status.value !== 'downloading') {
			availableVersion.value = remoteVersion
			status.value = 'available'
		} else if(status.value === 'checking') {
			status.value = 'up-to-date'
		}
		await refreshCacheBuckets()
		return
	}

	try {
		await registerAndDownloadWorker(scriptUrl)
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
		() => status.value === 'available' || status.value === 'downloading' || status.value === 'ready',
	)

	const totalCachedFilesCount = computed(() =>
		cacheBuckets.value.reduce((sum, bucket) => sum + bucket.urls.length, 0),
	)

	async function checkForUpdates(): Promise<void> {
		const {settings} = useParentalSettings()
		if(!settings.autoUpdateEnabled) {
			status.value = 'checking'
			const remoteVersion = await probeRemoteWorkerVersion(activeScriptUrl)
			if(remoteVersion && remoteVersion !== currentVersion) {
				availableVersion.value = remoteVersion
				status.value = 'available'
			} else {
				status.value = 'up-to-date'
			}
			await refreshCacheBuckets()
			return
		}

		if(!activeRegistration) {
			await initializeServiceWorkerTracking(activeScriptUrl)
			await refreshCacheBuckets()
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
		await refreshCacheBuckets()
	}

	async function downloadAndInstallUpdate(): Promise<void> {
		if(typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) {
			status.value = 'unsupported'
			return
		}
		status.value = 'downloading'
		try {
			if(!activeRegistration) {
				await registerAndDownloadWorker(activeScriptUrl)
			} else {
				await activeRegistration.update()
				syncRegistrationState(activeRegistration)
			}
		} catch {
			status.value = 'error'
		}
	}

	async function removeCachedFile(cacheName: string, pathname: string): Promise<void> {
		if(typeof window === 'undefined' || !('caches' in window)) {
			return
		}
		try {
			const cache = await window.caches.open(cacheName)
			const requests = await cache.keys()
			for(const request of requests) {
				const requestPath = new URL(request.url).pathname
				if(requestPath === pathname || request.url === pathname) {
					await cache.delete(request)
				}
			}
			await refreshCacheBuckets()
		} catch {
			// Ignore cache deletion failures
		}
	}

	async function deleteCacheBucket(cacheName: string): Promise<void> {
		if(typeof window === 'undefined' || !('caches' in window)) {
			return
		}
		try {
			await window.caches.delete(cacheName)
			await refreshCacheBuckets()
		} catch {
			// Ignore cache deletion failures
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
		currentDownloadFile,
		downloadedFileUrls,
		downloadedFiles,
		totalFiles,
		progressPercent,
		isUpdateAvailable,
		cacheBuckets,
		totalCachedFilesCount,
		refreshCacheBuckets,
		removeCachedFile,
		deleteCacheBucket,
		checkForUpdates,
		downloadAndInstallUpdate,
		applyUpdateAndReload,
	}
}
