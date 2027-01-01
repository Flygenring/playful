import {flushPromises, mount, type VueWrapper} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {useServiceWorkerUpdate} from '@/composable/session/useServiceWorkerUpdate'
import {ENGLISH_BRITISH_DICTIONARY} from '@/locale/en-GB'
import TabTechnical from './TabTechnical.vue'

describe('TabTechnical, CacheInspector & StorageInspector', () => {
	let mountedWrapper: VueWrapper | null = null

	beforeEach(() => {
		localStorage.clear()
		localStorage.setItem('playful.demo.v1', JSON.stringify({level: 3}))
		localStorage.setItem('playful.speedTap.highScore.5.v1', '55')
		const tracker = useServiceWorkerUpdate()
		tracker.status.value = 'up-to-date'
		tracker.availableVersion.value = null
		tracker.cacheBuckets.value = new Array()
		tracker.downloadedFileUrls.value = new Array()
	})

	afterEach(() => {
		if(mountedWrapper) {
			mountedWrapper.unmount()
			mountedWrapper = null
		}
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('toggles CacheInspector and StorageInspector panels and unlocks reset actions', async() => {
		mountedWrapper = mount(TabTechnical, {
			props: {
				copy: ENGLISH_BRITISH_DICTIONARY.views.help,
				isTechnicalUnlocked: false,
			},
		})
		await flushPromises()

		// Toggle CacheInspector
		const outlineButtons = mountedWrapper.findAll('button.action-trigger.variant-outline')
		await outlineButtons.at(0)?.trigger('click')
		expect(mountedWrapper.find('.cache-details-panel').exists()).toBe(true)

		// Toggle StorageInspector and inspect stored JSON
		const storageToggle = mountedWrapper.get('.storage-header-row button.action-trigger')
		await storageToggle.trigger('click')
		expect(mountedWrapper.find('.storage-entry-key').text()).toBe('playful.demo.v1')
		expect(mountedWrapper.find('.storage-entry-json').text()).toContain('"level": 3')

		// Emits requestUnlockTechnical while locked, and clears localStorage once unlocked
		await outlineButtons.at(1)?.trigger('click')
		expect(mountedWrapper.emitted('requestUnlockTechnical')).toHaveLength(1)

		await mountedWrapper.setProps({isTechnicalUnlocked: true})
		const resetButtons = mountedWrapper.findAll('.reset-actions-row button.action-trigger')
		await resetButtons.at(2)?.trigger('click')
		expect(localStorage.getItem('playful.demo.v1')).toBeNull()
	})

	it('resets scores and settings independently when unlocked', async() => {
		mountedWrapper = mount(TabTechnical, {
			props: {
				copy: ENGLISH_BRITISH_DICTIONARY.views.help,
				isTechnicalUnlocked: true,
			},
		})
		await flushPromises()

		const resetButtons = mountedWrapper.findAll('.reset-actions-row button.action-trigger')
		await resetButtons.at(0)?.trigger('click')
		expect(localStorage.getItem('playful.speedTap.highScore.5.v1')).toBeNull()
		expect(resetButtons.at(0)?.text()).toBe('Cleared')

		await resetButtons.at(1)?.trigger('click')
		expect(resetButtons.at(1)?.text()).toBe('Cleared')
	})

	it('renders update badges and progress bars across available, downloading, and ready states', async() => {
		const tracker = useServiceWorkerUpdate()
		mountedWrapper = mount(TabTechnical, {
			props: {
				copy: ENGLISH_BRITISH_DICTIONARY.views.help,
				isTechnicalUnlocked: true,
			},
		})
		await flushPromises()

		tracker.availableVersion.value = '2.0.0'
		tracker.status.value = 'available'
		await mountedWrapper.vm.$nextTick()
		expect(mountedWrapper.find('.tech-badge.is-update-available').text()).toContain('2.0.0')
		expect(mountedWrapper.get('button.action-trigger.variant-primary').text()).toBe(
			'Download Update',
		)

		tracker.status.value = 'downloading'
		tracker.downloadedFiles.value = 3
		tracker.totalFiles.value = 6
		await mountedWrapper.vm.$nextTick()
		expect(mountedWrapper.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('50')

		tracker.status.value = 'ready'
		await mountedWrapper.vm.$nextTick()
		expect(mountedWrapper.get('button.action-trigger.variant-primary').text()).toBe(
			'Restart & Update',
		)
	})

	it('displays cached files inside CacheInspector and removes entries or buckets when clicked', async() => {
		const cachedUrls = new Set(
			Array.of('https://example.com/index.html', 'https://example.com/assets/app.js'),
		)
		const bucketNames = new Set(Array.of('playful-offline-v2'))
		const mockCache = {
			keys: vi.fn(async() => Array.from(cachedUrls).map((url) => ({url}) as Request)),
			delete: vi.fn(async(request: Request) => cachedUrls.delete(request.url)),
		}
		vi.stubGlobal('caches', {
			keys: vi.fn(async() => Array.from(bucketNames)),
			open: vi.fn(async() => mockCache),
			delete: vi.fn(async(name: string) => bucketNames.delete(name)),
		})

		mountedWrapper = mount(TabTechnical, {
			props: {
				copy: ENGLISH_BRITISH_DICTIONARY.views.help,
				isTechnicalUnlocked: true,
			},
		})
		await flushPromises()

		const inspectTrigger = mountedWrapper.get('button.action-trigger.variant-outline')
		await inspectTrigger.trigger('click')
		await flushPromises()

		expect(mountedWrapper.find('.cache-bucket-name').text()).toContain('playful-offline-v2 (2)')
		await mountedWrapper.get('button.cache-remove-file-action').trigger('click')
		await flushPromises()
		expect(mountedWrapper.find('.cache-bucket-name').text()).toContain('playful-offline-v2 (1)')

		await mountedWrapper.get('button.cache-delete-bucket-action').trigger('click')
		await flushPromises()
		expect(mountedWrapper.find('.cache-bucket-name').exists()).toBe(false)
	})
})
