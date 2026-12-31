// PLAYFUL_SW_VERSION: 0.0.0
const CACHE_NAME = 'playful-offline-v1'
const APP_VERSION = self.__APP_VERSION || '0.0.0'
const PRECACHE_URLS = self.__PRECACHE_MANIFEST || ['./', './index.html', './manifest.webmanifest']

async function broadcastToClients(payload) {
	const clients = await self.clients.matchAll({type: 'window', includeUncontrolled: true})
	for (const client of clients) {
		client.postMessage(payload)
	}
}

async function precacheWithProgress() {
	const cache = await caches.open(CACHE_NAME)
	const total = PRECACHE_URLS.length
	let loaded = 0

	await broadcastToClients({
		type: 'SW_UPDATE_PROGRESS',
		version: APP_VERSION,
		currentFile: null,
		loaded,
		total,
	})

	for (const url of PRECACHE_URLS) {
		await broadcastToClients({
			type: 'SW_UPDATE_PROGRESS',
			version: APP_VERSION,
			currentFile: url,
			loaded,
			total,
		})
		const request = new Request(url, {cache: 'reload'})
		const response = await fetch(request)
		if (!response || !response.ok) {
			throw new Error(`Failed to precache ${url}`)
		}
		await cache.put(url, response)
		loaded += 1
		await broadcastToClients({
			type: 'SW_UPDATE_PROGRESS',
			version: APP_VERSION,
			currentFile: url,
			loaded,
			total,
		})
	}
}

self.addEventListener('install', (event) => {
	event.waitUntil(precacheWithProgress())
})

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key !== CACHE_NAME)
						.map((oldKey) => caches.delete(oldKey)),
				),
			)
			.then(() => self.clients.claim()),
	)
})

self.addEventListener('message', (event) => {
	const data = event.data
	if (!data || typeof data !== 'object') {
		return
	}
	if (data.type === 'GET_SW_VERSION') {
		event.source?.postMessage({
			type: 'SW_VERSION_INFO',
			version: APP_VERSION,
		})
	} else if (data.type === 'SKIP_WAITING') {
		void self.skipWaiting()
	}
})

self.addEventListener('fetch', (event) => {
	const {request} = event
	if (request.method !== 'GET') {
		return
	}

	const url = new URL(request.url)
	if (url.origin !== self.location.origin) {
		return
	}

	// Network-first for HTML navigations so online updates arrive immediately, falling back to cached index.html offline
	if (request.mode === 'navigate') {
		event.respondWith(
			fetch(request)
				.then((networkResponse) => {
					const copy = networkResponse.clone()
					void caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy))
					return networkResponse
				})
				.catch(() => caches.match('./index.html')),
		)
		return
	}

	// Cache-first for all static assets (JS, CSS, fonts, game tiles, icons), caching newly fetched files on the fly
	event.respondWith(
		caches.match(request).then((cachedResponse) => {
			if (cachedResponse) {
				return cachedResponse
			}
			return fetch(request).then((networkResponse) => {
				if (networkResponse && networkResponse.ok) {
					const copy = networkResponse.clone()
					void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
				}
				return networkResponse
			})
		}),
	)
})
