import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

interface MockGainNode {
	gain: {
		value: number
		setValueAtTime: ReturnType<typeof vi.fn>
		linearRampToValueAtTime: ReturnType<typeof vi.fn>
		exponentialRampToValueAtTime: ReturnType<typeof vi.fn>
		cancelScheduledValues: ReturnType<typeof vi.fn>
	}
	connect: ReturnType<typeof vi.fn>
}

interface MockBufferSourceNode {
	buffer: AudioBuffer | null
	onended: (() => void) | null
	connect: ReturnType<typeof vi.fn>
	start: ReturnType<typeof vi.fn>
}

describe('useSoundEffects', () => {
	let createdGainNodes: Array<MockGainNode>
	let createdBufferSources: Array<MockBufferSourceNode>
	let mockAudioContext: {
		state: AudioContextState
		currentTime: number
		destination: AudioDestinationNode
		resume: ReturnType<typeof vi.fn>
		createOscillator: ReturnType<typeof vi.fn>
		createGain: ReturnType<typeof vi.fn>
		createBufferSource: ReturnType<typeof vi.fn>
		decodeAudioData: ReturnType<typeof vi.fn>
	}

	beforeEach(async() => {
		vi.resetModules()
		createdGainNodes = new Array<MockGainNode>()
		createdBufferSources = new Array<MockBufferSourceNode>()

		const {useParentalSession} = await import('../session/useParentalSession')
		const session = useParentalSession()
		session.settings.isMuted = false

		mockAudioContext = {
			state: 'suspended',
			currentTime: 0,
			destination: {} as AudioDestinationNode,
			resume: vi.fn().mockImplementation(async() => {
				mockAudioContext.state = 'running'
			}),
			createOscillator: vi.fn(() => ({
				type: 'sine',
				frequency: {
					setValueAtTime: vi.fn(),
					exponentialRampToValueAtTime: vi.fn(),
				},
				connect: vi.fn(),
				start: vi.fn(),
				stop: vi.fn(),
			})),
			createGain: vi.fn(() => {
				const node: MockGainNode = {
					gain: {
						value: 1,
						setValueAtTime: vi.fn((val: number) => {
							node.gain.value = val
						}),
						linearRampToValueAtTime: vi.fn((val: number) => {
							node.gain.value = val
						}),
						exponentialRampToValueAtTime: vi.fn(),
						cancelScheduledValues: vi.fn(),
					},
					connect: vi.fn(),
				}
				createdGainNodes.push(node)
				return node
			}),
			createBufferSource: vi.fn(() => {
				const source: MockBufferSourceNode = {
					buffer: null,
					onended: null,
					connect: vi.fn(),
					start: vi.fn(),
				}
				createdBufferSources.push(source)
				return source
			}),
			decodeAudioData: vi.fn().mockResolvedValue({duration: 0.5} as AudioBuffer),
		}

		vi.stubGlobal(
			'AudioContext',
			vi.fn(function() {
				return mockAudioContext
			}),
		)
	})

	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('resumes a suspended AudioContext and preloads global sound assets when unlockAudioEngine is called', async() => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
			}),
		)

		const {useSoundEffects, GLOBAL_SOUND_EFFECTS} = await import('./useSoundEffects')
		const {unlockAudioEngine} = useSoundEffects()

		await unlockAudioEngine()

		expect(mockAudioContext.resume).toHaveBeenCalledTimes(1)
		expect(mockAudioContext.state).toBe('running')
		expect(Object.keys(GLOBAL_SOUND_EFFECTS)).toEqual(Array.of('fart-1', 'fart-2', 'fart-3'))
	})

	it('does not create oscillators or play audio when muted', async() => {
		const {useParentalSession} = await import('../session/useParentalSession')
		const {useSoundEffects} = await import('./useSoundEffects')
		const session = useParentalSession()
		session.settings.isMuted = true

		const {playSynthesizedTone, playSound} = useSoundEffects()

		playSynthesizedTone('chime')
		await expect(playSound('fart-1')).resolves.toBe(false)

		expect(mockAudioContext.createOscillator).not.toHaveBeenCalled()
		expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled()
	})

	it('schedules sine oscillators when playing synthesised tones unmuted', async() => {
		const {useSoundEffects} = await import('./useSoundEffects')
		const {playSynthesizedTone} = useSoundEffects()

		playSynthesizedTone('pop')

		expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(2)
		expect(mockAudioContext.createGain).toHaveBeenCalledTimes(3)
	})

	it('preloads and plays decoded audio buffers and fails silently on missing files', async() => {
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValueOnce({
					arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
				})
				.mockRejectedValueOnce(new Error('Offline missing file')),
		)

		const {useSoundEffects} = await import('./useSoundEffects')
		const {preloadSounds, playSound} = useSoundEffects()

		preloadSounds(Array.of('./audio/bell.mp3', './audio/missing.mp3'))
		await expect(playSound('./audio/bell.mp3')).resolves.toBe(true)
		await expect(playSound('./audio/missing.mp3')).resolves.toBe(false)

		expect(mockAudioContext.decodeAudioData).toHaveBeenCalledTimes(1)
		expect(mockAudioContext.createBufferSource).toHaveBeenCalledTimes(1)
	})

	it('decodes base64 data URLs directly without calling fetch (Android Brave compatibility)', async() => {
		const fetchSpy = vi.fn()
		vi.stubGlobal('fetch', fetchSpy)

		const {useSoundEffects} = await import('./useSoundEffects')
		const {playSound} = useSoundEffects()

		await expect(playSound('data:audio/mpeg;base64,SUQzAwAAAAAA')).resolves.toBe(true)
		expect(fetchSpy).not.toHaveBeenCalled()
		expect(mockAudioContext.createBufferSource).toHaveBeenCalledTimes(1)
	})

	it('ducks low-priority effects while high-priority speech plays simultaneously and queues consecutive speech', async() => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
			}),
		)

		const {useSoundEffects} = await import('./useSoundEffects')
		const {playSound, playRisingPop} = useSoundEffects()

		const firstStarted = await playSound('./audio/a.mp3', {exclusive: true})
		expect(firstStarted).toBe(true)
		expect(createdBufferSources).toHaveLength(1)

		const standardBus = createdGainNodes.at(0)!
		expect(standardBus.gain.value).toBeCloseTo(0.22, 2)

		playRisingPop(1)
		expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(1)

		const secondPromise = playSound('./audio/b.mp3', {exclusive: true})
		await Promise.resolve()
		expect(createdBufferSources).toHaveLength(1)

		createdBufferSources.at(0)?.onended?.()
		expect(await secondPromise).toBe(true)
		expect(createdBufferSources).toHaveLength(2)
		expect(standardBus.gain.value).toBeCloseTo(0.22, 2)

		createdBufferSources.at(1)?.onended?.()
		expect(standardBus.gain.value).toBe(1)
	})
})
