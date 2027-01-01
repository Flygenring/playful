import {computed, ref} from 'vue'
import {
	deleteOfflineCacheBucket,
	deleteOfflineCacheEntry,
	listOfflineCacheBuckets,
	probeRemoteAppVersion,
	type CacheBucketSummary,
} from '@/engine/serviceWorkerCache'
import {useParentalSettings} from './useParentalSettings'

export type {CacheBucketSummary}

export type ServiceWorkerUpdateStatus =
	| 'unsupported'
	| 'checking'
	| 'up-to-date'
	| 'available'
	| 'downloading'
	| 'ready'
	| 'error'

interface ServiceWorkerUpdateMessage {
	readonly type?: string
	readonly version?: string
	readonly currentFile?: string | null
	readonly loaded?: number
	readonly total?: number
}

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
let activeVersionUrl = './version.json'
let isInitialized = false
let isReloadingForUpdate = false

async function refreshCacheBuckets(): Promise<void> {
	cacheBuckets.value = await listOfflineCacheBuckets()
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

async function registerAndDownloadWorker(scriptUrl: string): Promise<void> {
	const registration = await navigator.serviceWorker.register(scriptUrl, {updateViaCache: 'none'})
	syncRegistrationState(registration)
	registration.addEventListener('updatefound', () => {
		attachInstallingWorker(registration.installing)
	})
}

async function checkManifestForManualUpdate(): Promise<void> {
	const remoteVersion = await probeRemoteAppVersion(activeVersionUrl)
	if(
		remoteVersion &&
		remoteVersion !== currentVersion &&
		status.value !== 'ready' &&
		status.value !== 'downloading'
	) {
		availableVersion.value = remoteVersion
		status.value = 'available'
	} else if(status.value === 'checking') {
		availableVersion.value = null
		status.value = 'up-to-date'
	}
}

export async function initializeServiceWorkerTracking(
	scriptUrl = './worker.js',
	versionUrl = './version.json',
): Promise<void> {
	activeScriptUrl = scriptUrl
	activeVersionUrl = versionUrl
	if(typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) {
		status.value = 'unsupported'
		return
	}
	if(!isInitialized) {
		isInitialized = true
		navigator.serviceWorker.addEventListener('message', processWorkerMessage)
		navigator.serviceWorker.addEventListener('controllerchange', () => {
			if(isReloadingForUpdate) {
				availableVersion.value = null
				status.value = 'up-to-date'
				void refreshCacheBuckets()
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
		await checkManifestForManualUpdate()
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
		return totalFiles.value <= 0
			? 0
			: Math.min(100, Math.round((downloadedFiles.value / totalFiles.value) * 100))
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
			if(status.value !== 'downloading' && status.value !== 'ready') {
				status.value = 'checking'
			}
			await checkManifestForManualUpdate()
			await refreshCacheBuckets()
			return
		}
		if(!activeRegistration) {
			await initializeServiceWorkerTracking(activeScriptUrl, activeVersionUrl)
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
		await deleteOfflineCacheEntry(cacheName, pathname)
		await refreshCacheBuckets()
	}

	async function deleteCacheBucket(cacheName: string): Promise<void> {
		await deleteOfflineCacheBucket(cacheName)
		await refreshCacheBuckets()
	}

	function applyUpdateAndReload(): void {
		const waitingWorker = activeRegistration?.waiting
		if(!waitingWorker) {
			availableVersion.value = null
			status.value = 'up-to-date'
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
