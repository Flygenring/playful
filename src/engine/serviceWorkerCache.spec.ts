import {afterEach, describe, expect, it, vi} from 'vitest'
import {
	deleteOfflineCacheBucket,
	deleteOfflineCacheEntry,
	listOfflineCacheBuckets,
	probeRemoteAppVersion,
} from './serviceWorkerCache'

describe('serviceWorkerCache engine', () => {
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('lists playful-offline-* buckets, removes individual entries, and deletes entire buckets', async() => {
		const storedUrls = new Set(Array.of('https://example.com/app.js', 'https://example.com/index.html'))
		const mockCache = {
			keys: vi.fn(async() => Array.from(storedUrls).map((url) => ({url}) as Request)),
			delete: vi.fn(async(request: Request) => storedUrls.delete(request.url)),
		}
		const bucketKeys = new Set(Array.of('playful-offline-v1', 'other-cache'))

		vi.stubGlobal('caches', {
			keys: vi.fn(async() => Array.from(bucketKeys)),
			open: vi.fn(async() => mockCache),
			delete: vi.fn(async(name: string) => bucketKeys.delete(name)),
		})

		const initialBuckets = await listOfflineCacheBuckets()
		expect(initialBuckets).toEqual(
			Array.of({
				cacheName: 'playful-offline-v1',
				urls: Array.of('/app.js', '/index.html'),
			}),
		)

		await deleteOfflineCacheEntry('playful-offline-v1', '/app.js')
		expect((await listOfflineCacheBuckets()).at(0)?.urls).toEqual(Array.of('/index.html'))

		await deleteOfflineCacheBucket('playful-offline-v1')
		expect(await listOfflineCacheBuckets()).toEqual(new Array())
	})

	it('extracts version from version.json and returns null on network errors', async() => {
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValueOnce({
					ok: true,
					json: async() => ({version: '2.4.1'}),
				})
				.mockRejectedValueOnce(new Error('Offline')),
		)

		await expect(probeRemoteAppVersion('./version.json')).resolves.toBe('2.4.1')
		await expect(probeRemoteAppVersion('./version.json')).resolves.toBeNull()
	})
})
