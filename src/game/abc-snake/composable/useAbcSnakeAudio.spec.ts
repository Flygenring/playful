import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

describe('useAbcSnakeAudio', () => {
	beforeEach(async() => {
		vi.resetModules()
		const {useParentalSession} = await import('@/composable/session/useParentalSession')
		useParentalSession().settings.isMuted = false
	})

	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('resolves bundled da-DK spoken audio clips for letters (including Æ, Ø, Å) and numbers', async() => {
		const {resolveSpokenSymbolAudioUrl} = await import('./useAbcSnakeAudio')

		expect(resolveSpokenSymbolAudioUrl('da-DK', 'A')).toBeTruthy()
		expect(resolveSpokenSymbolAudioUrl('da-DK', 'Å')).toBeTruthy()
		expect(resolveSpokenSymbolAudioUrl('da-DK', '15')).toBeTruthy()
		expect(resolveSpokenSymbolAudioUrl('en-GB', 'A')).toBeNull()
	})

	it('plays exclusive spoken audio when available in da-DK and falls back to rising pops in en-GB', async() => {
		const playSoundMock = vi.fn().mockResolvedValue(true)
		const playRisingPopMock = vi.fn()
		const preloadSoundsMock = vi.fn()
		const unlockAudioEngineMock = vi.fn().mockResolvedValue(undefined)

		vi.doMock('@/composable/media/useSoundEffects', () => ({
			GLOBAL_SOUND_EFFECTS: {'fart-1': '/fart-1.mp3', 'fart-2': '/fart-2.mp3', 'fart-3': '/fart-3.mp3'},
			useSoundEffects: () => ({
				unlockAudioEngine: unlockAudioEngineMock,
				preloadSounds: preloadSoundsMock,
				playSound: playSoundMock,
				getSoundDurationSeconds: vi.fn(() => 0.8),
				playRisingPop: playRisingPopMock,
				playSynthesizedTone: vi.fn(),
			}),
		}))

		const {useAbcSnakeAudio} = await import('./useAbcSnakeAudio')
		const audio = useAbcSnakeAudio()

		await audio.prepareAudioForLocale('da-DK')
		expect(unlockAudioEngineMock).toHaveBeenCalledTimes(1)
		expect(preloadSoundsMock).toHaveBeenCalledTimes(1)

		audio.playChompedSymbol('da-DK', 'B', 2)
		expect(playSoundMock).toHaveBeenCalledWith(expect.any(String), {exclusive: true})
		expect(playRisingPopMock).not.toHaveBeenCalled()

		audio.playChompedSymbol('en-GB', 'B', 2)
		expect(playRisingPopMock).toHaveBeenCalledWith(2)
	})

	it('plays one of the three tail-drop sound effects when a new block spawns behind the snake', async() => {
		const playSoundMock = vi.fn().mockResolvedValue(true)

		vi.doMock('@/composable/media/useSoundEffects', () => ({
			GLOBAL_SOUND_EFFECTS: {'fart-1': '/fart-1.mp3', 'fart-2': '/fart-2.mp3', 'fart-3': '/fart-3.mp3'},
			useSoundEffects: () => ({
				unlockAudioEngine: vi.fn(),
				preloadSounds: vi.fn(),
				playSound: playSoundMock,
				getSoundDurationSeconds: vi.fn(() => 0.65),
				playRisingPop: vi.fn(),
				playSynthesizedTone: vi.fn(),
			}),
		}))

		const {useAbcSnakeAudio, TAIL_DROP_SOUND_KEYS} = await import('./useAbcSnakeAudio')
		const audio = useAbcSnakeAudio()

		audio.playTailDropPop()
		expect(playSoundMock).toHaveBeenCalledTimes(1)
		expect(TAIL_DROP_SOUND_KEYS).toContain(playSoundMock.mock.calls.at(0)?.at(0))
	})
})

