export interface CacheBucketSummary {
	readonly cacheName: string
	readonly urls: ReadonlyArray<string>
}

const OFFLINE_CACHE_PREFIX = 'playful-offline-'

export async function listOfflineCacheBuckets(): Promise<Array<CacheBucketSummary>> {
	if(typeof window === 'undefined' || !('caches' in window)) {
		return new Array<CacheBucketSummary>()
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
						return new URL(request.url).pathname
					} catch {
						return request.url
					}
				})
				.sort()
			summaries.push({cacheName, urls})
		}
		return summaries
	} catch {
		return new Array<CacheBucketSummary>()
	}
}

export async function deleteOfflineCacheEntry(cacheName: string, pathname: string): Promise<void> {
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
	} catch {
		// Ignore cache deletion failures
	}
}

export async function deleteOfflineCacheBucket(cacheName: string): Promise<void> {
	if(typeof window === 'undefined' || !('caches' in window)) {
		return
	}
	try {
		await window.caches.delete(cacheName)
	} catch {
		// Ignore cache deletion failures
	}
}

export async function probeRemoteAppVersion(versionManifestUrl = './version.json'): Promise<string | null> {
	if(typeof fetch === 'undefined') {
		return null
	}
	try {
		const response = await fetch(versionManifestUrl, {cache: 'no-store'})
		if(!response.ok) {
			return null
		}
		const payload = (await response.json()) as {version?: unknown}
		return typeof payload.version === 'string' && payload.version.trim().length > 0
			? payload.version.trim()
			: null
	} catch {
		return null
	}
}
