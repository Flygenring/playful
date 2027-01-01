import type {SupportedLocale} from '@/type/locale'
import {useSoundEffects, type GlobalSoundEffectKey} from '@/composable/media/useSoundEffects'

const SPOKEN_AUDIO_MODULES = import.meta.glob<string>(
	'../../../assets/game/abc-snake/audio/*/*.mp3',
	{eager: true, import: 'default'},
)

const SPOKEN_AUDIO_BY_KEY = new Map<string, string>()
const SPOKEN_URLS_BY_LOCALE = new Map<string, Array<string>>()

for(const [filePath, assetUrl] of Object.entries(SPOKEN_AUDIO_MODULES)) {
	const match = /\/audio\/([^/]+)\/([^/]+)\.mp3$/i.exec(filePath.replaceAll('\\', '/'))
	if(match) {
		const localeFolder = match.at(1) ?? ''
		const symbolStem = (match.at(2) ?? '').toLowerCase()
		SPOKEN_AUDIO_BY_KEY.set(`${localeFolder}:${symbolStem}`, assetUrl)

		const localeUrls = SPOKEN_URLS_BY_LOCALE.get(localeFolder) ?? new Array<string>()
		localeUrls.push(assetUrl)
		SPOKEN_URLS_BY_LOCALE.set(localeFolder, localeUrls)
	}
}

export const TAIL_DROP_SOUND_KEYS: ReadonlyArray<GlobalSoundEffectKey> = Array.of(
	'fart-1',
	'fart-2',
	'fart-3',
)

export function resolveSpokenSymbolAudioUrl(
	locale: SupportedLocale,
	symbol: string,
): string | null {
	return SPOKEN_AUDIO_BY_KEY.get(`${locale}:${symbol.toLowerCase()}`) ?? null
}

export function pickNextTailDropVariant(
	previousVariant: 1 | 2 | 3 | null,
	roll = Math.random(),
): 1 | 2 | 3 {
	if(previousVariant === 2 || previousVariant === 3) {
		return 1
	}
	if(roll < 0.6) {
		return 1
	}
	if(roll < 0.9) {
		return 2
	}
	return 3
}

export function useAbcSnakeAudio() {
	const {
		unlockAudioEngine,
		preloadSounds,
		playSound,
		getSoundDurationSeconds,
		playRisingPop,
		playSynthesizedTone,
	} = useSoundEffects()

	let lastTailDropVariant: 1 | 2 | 3 | null = null

	async function prepareAudioForLocale(locale: SupportedLocale): Promise<void> {
		await unlockAudioEngine()
		const localeClips = SPOKEN_URLS_BY_LOCALE.get(locale)
		if(localeClips) {
			preloadSounds(localeClips)
		}
	}

	function playChompedSymbol(locale: SupportedLocale, symbol: string, comboIndex: number): void {
		const spokenUrl = resolveSpokenSymbolAudioUrl(locale, symbol)
		if(spokenUrl) {
			void playSound(spokenUrl, {exclusive: true})
			return
		}
		playRisingPop(comboIndex)
	}

	function getSymbolSpokenDurationSeconds(
		locale: SupportedLocale,
		symbol: string,
		fallbackSeconds: number,
	): number {
		const spokenUrl = resolveSpokenSymbolAudioUrl(locale, symbol)
		return spokenUrl
			? getSoundDurationSeconds(spokenUrl, fallbackSeconds)
			: fallbackSeconds
	}

	function playTailDropPop(): void {
		const chosenVariant = pickNextTailDropVariant(lastTailDropVariant)
		lastTailDropVariant = chosenVariant
		const soundKey = TAIL_DROP_SOUND_KEYS.at(chosenVariant - 1)
		if(soundKey) {
			void playSound(soundKey)
		}
	}

	return {
		prepareAudioForLocale,
		playChompedSymbol,
		getSymbolSpokenDurationSeconds,
		playTailDropPop,
		playSynthesizedTone,
	}
}
