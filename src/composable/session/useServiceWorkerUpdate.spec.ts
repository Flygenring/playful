import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

describe('useServiceWorkerUpdate', () => {
	beforeEach(() => {
		vi.resetModules()
	})

	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('reports unsupported status gracefully when navigator.serviceWorker is unavailable', async() => {
		const originalServiceWorker = navigator.serviceWorker
		Object.defineProperty(navigator, 'serviceWorker', {
			configurable: true,
			value: undefined,
		})

		try {
			const {initializeServiceWorkerTracking, useServiceWorkerUpdate} = await import(
				'./useServiceWorkerUpdate'
				)
			await initializeServiceWorkerTracking('./worker.js')

			const tracker = useServiceWorkerUpdate()
			expect(tracker.status.value).toBe('unsupported')
			expect(tracker.isUpdateAvailable.value).toBe(false)
			expect(tracker.progressPercent.value).toBe(0)
		} finally {
			Object.defineProperty(navigator, 'serviceWorker', {
				configurable: true,
				value: originalServiceWorker,
			})
		}
	})

	it('tracks download progress messages, waiting worker readiness, and SKIP_WAITING reload', async() => {
		const messageListeners = new Array<(event: MessageEvent) => void>()
		const controllerListeners = new Array<() => void>()
		const waitingPostMessage = vi.fn()
		const reloadSpy = vi.fn()

		vi.stubGlobal('location', {
			...window.location,
			reload: reloadSpy,
		})

		const mockRegistration = {
			active: {state: 'activated'},
			installing: null,
			waiting: null as {postMessage: ReturnType<typeof vi.fn>} | null,
			update: vi.fn().mockImplementation(async() => {
				mockRegistration.waiting = {postMessage: waitingPostMessage}
			}),
			addEventListener: vi.fn(),
		}

		Object.defineProperty(navigator, 'serviceWorker', {
			configurable: true,
			value: {
				controller: {},
				register: vi.fn().mockResolvedValue(mockRegistration),
				addEventListener: vi.fn((eventName: string, listener: (event: MessageEvent) => void) => {
					if(eventName === 'message') {
						messageListeners.push(listener)
					} else if(eventName === 'controllerchange') {
						controllerListeners.push(listener as unknown as () => void)
					}
				}),
			},
		})

		const {initializeServiceWorkerTracking, useServiceWorkerUpdate} = await import(
			'./useServiceWorkerUpdate'
			)
		await initializeServiceWorkerTracking('./worker.js')

		const tracker = useServiceWorkerUpdate()
		expect(tracker.status.value).toBe('up-to-date')

		// Simulate Service Worker precache progress broadcast
		for(const listener of messageListeners) {
			listener({
				data: {
					type: 'SW_UPDATE_PROGRESS',
					version: '1.2.0',
					currentFile: './assets/index.js',
					loaded: 1,
					total: 2,
				},
			} as MessageEvent)
		}

		expect(tracker.status.value).toBe('downloading')
		expect(tracker.availableVersion.value).toBe('1.2.0')
		expect(tracker.progressPercent.value).toBe(50)
		expect(tracker.isUpdateAvailable.value).toBe(true)

		// Check for updates picks up waiting worker -> status becomes ready
		await tracker.checkForUpdates()
		expect(tracker.status.value).toBe('ready')
		expect(tracker.progressPercent.value).toBe(100)

		// Applying update posts SKIP_WAITING and reloads once controller changes
		tracker.applyUpdateAndReload()
		expect(waitingPostMessage).toHaveBeenCalledWith({type: 'SKIP_WAITING'})

		for(const listener of controllerListeners) {
			listener()
		}
		expect(reloadSpy).toHaveBeenCalledTimes(1)
	})

	it('notifies of available updates without downloading until downloadAndInstallUpdate is called when autoUpdateEnabled is false', async() => {
		const {useParentalSettings} = await import('./useParentalSettings')
		useParentalSettings().settings.autoUpdateEnabled = false

		const registerSpy = vi.fn().mockResolvedValue({
			active: {state: 'activated'},
			installing: null,
			waiting: null,
			update: vi.fn(),
			addEventListener: vi.fn(),
		})

		Object.defineProperty(navigator, 'serviceWorker', {
			configurable: true,
			value: {
				controller: {},
				register: registerSpy,
				getRegistration: vi.fn().mockResolvedValue(undefined),
				addEventListener: vi.fn(),
			},
		})

		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: true,
				json: () => Promise.resolve({version: '9.9.9'}),
			}),
		)

		const {initializeServiceWorkerTracking, useServiceWorkerUpdate} = await import('./useServiceWorkerUpdate')
		await initializeServiceWorkerTracking('./worker.js', './version.json')

		const tracker = useServiceWorkerUpdate()
		expect(tracker.status.value).toBe('available')
		expect(tracker.availableVersion.value).toBe('9.9.9')
		expect(tracker.isUpdateAvailable.value).toBe(true)
		expect(registerSpy).not.toHaveBeenCalled()

		await tracker.downloadAndInstallUpdate()
		expect(registerSpy).toHaveBeenCalledWith('./worker.js', {updateViaCache: 'none'})
	})
})
