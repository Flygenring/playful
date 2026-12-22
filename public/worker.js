const CACHE_NAME = 'playful-offline-v1'
const PRECACHE_URLS = self.__PRECACHE_MANIFEST || ['./', './index.html', './manifest.webmanifest']

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE_NAME)
			.then((cache) => cache.addAll(PRECACHE_URLS))
			.then(() => self.skipWaiting()),
	)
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

self.addEventListener('fetch', (event) => {
	const {request} = event
	if(request.method !== 'GET') {
		return
	}

	const url = new URL(request.url)
	if(url.origin !== self.location.origin) {
		return
	}

	// Network-first for HTML navigations so online updates arrive immediately, falling back to cached index.html offline
	if(request.mode === 'navigate') {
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
			if(cachedResponse) {
				return cachedResponse
			}
			return fetch(request).then((networkResponse) => {
				if(networkResponse && networkResponse.ok) {
					const copy = networkResponse.clone()
					void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
				}
				return networkResponse
			})
		}),
	)
})
