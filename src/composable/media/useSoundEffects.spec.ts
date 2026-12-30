import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

describe('useSoundEffects', () => {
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
		const {useParentalSession} = await import('../session/useParentalSession.ts')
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
				frequency: {setValueAtTime: vi.fn()},
				connect: vi.fn(),
				start: vi.fn(),
				stop: vi.fn(),
			})),
			createGain: vi.fn(() => ({
				gain: {
					setValueAtTime: vi.fn(),
					exponentialRampToValueAtTime: vi.fn(),
				},
				connect: vi.fn(),
			})),
			createBufferSource: vi.fn(() => ({
				buffer: null,
				connect: vi.fn(),
				start: vi.fn(),
			})),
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

	it('resumes a suspended AudioContext when unlockAudioEngine is called', async() => {
		const {useSoundEffects} = await import('./useSoundEffects.ts')
		const {unlockAudioEngine} = useSoundEffects()

		await unlockAudioEngine()

		expect(mockAudioContext.resume).toHaveBeenCalledTimes(1)
		expect(mockAudioContext.state).toBe('running')
	})

	it('does not create oscillators or play audio when muted', async() => {
		const {useParentalSession} = await import('../session/useParentalSession.ts')
		const {useSoundEffects} = await import('./useSoundEffects.ts')
		const session = useParentalSession()
		session.settings.isMuted = true

		const {playSynthesizedTone, playBufferedSound} = useSoundEffects()

		playSynthesizedTone('chime')
		playBufferedSound('pop-sound')

		expect(mockAudioContext.createOscillator).not.toHaveBeenCalled()
		expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled()
	})

	it('schedules sine oscillators when playing synthesised tones unmuted', async() => {
		const {useSoundEffects} = await import('./useSoundEffects.ts')
		const {playSynthesizedTone} = useSoundEffects()

		playSynthesizedTone('pop')

		expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(2)
		expect(mockAudioContext.createGain).toHaveBeenCalledTimes(2)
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

		const {useSoundEffects} = await import('./useSoundEffects.ts')
		const {preloadAudioBuffer, playBufferedSound} = useSoundEffects()

		await preloadAudioBuffer('bell-effect', './audio/bell.mp3')
		playBufferedSound('bell-effect')

		expect(mockAudioContext.decodeAudioData).toHaveBeenCalledTimes(1)
		expect(mockAudioContext.createBufferSource).toHaveBeenCalledTimes(1)

		// Missing file does not throw an unhandled rejection
		await expect(preloadAudioBuffer('missing-effect', './audio/missing.mp3')).resolves.toBeUndefined()
	})
})
