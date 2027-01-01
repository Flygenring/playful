import {
	getLoadedAudioDurationSeconds,
	loadAudioAssetBuffer,
	playAudioAsset,
	playCountdownToneOnBus,
	playRisingPopOnBus,
	playSynthesizedToneOnBus,
	unlockSharedAudioContext,
} from '@/engine/audio'
import type {PlayAudioOptions, SynthesizedTonePreset} from '@/type/audio'
import {useParentalSession} from '../session/useParentalSession'
import fart1AudioUrl from '@/assets/audio/fart-1.mp3'
import fart2AudioUrl from '@/assets/audio/fart-2.mp3'
import fart3AudioUrl from '@/assets/audio/fart-3.mp3'

export const GLOBAL_SOUND_EFFECTS = {
	'fart-1': fart1AudioUrl,
	'fart-2': fart2AudioUrl,
	'fart-3': fart3AudioUrl,
} as const

export type GlobalSoundEffectKey = keyof typeof GLOBAL_SOUND_EFFECTS

export function useSoundEffects() {
	const {settings} = useParentalSession()
	const isMuted = () => settings.isMuted

	function preloadSounds(assetUrls: ReadonlyArray<string>): void {
		for(const url of assetUrls) {
			void loadAudioAssetBuffer(url)
		}
	}

	async function unlockAudioEngine(): Promise<void> {
		await unlockSharedAudioContext()
		preloadSounds(Object.values(GLOBAL_SOUND_EFFECTS))
	}

	function resolveAssetUrl(soundKeyOrUrl: GlobalSoundEffectKey | string): string {
		if(soundKeyOrUrl in GLOBAL_SOUND_EFFECTS) {
			return GLOBAL_SOUND_EFFECTS[soundKeyOrUrl as GlobalSoundEffectKey]
		}
		return soundKeyOrUrl
	}

	function playSound(
		soundKeyOrUrl: GlobalSoundEffectKey | string,
		options?: PlayAudioOptions,
	): Promise<boolean> {
		const assetUrl = resolveAssetUrl(soundKeyOrUrl)
		return playAudioAsset(assetUrl, isMuted, options)
	}

	function getSoundDurationSeconds(
		soundKeyOrUrl: GlobalSoundEffectKey | string,
		fallbackSeconds = 0.65,
	): number {
		return getLoadedAudioDurationSeconds(resolveAssetUrl(soundKeyOrUrl), fallbackSeconds)
	}

	function playSynthesizedTone(preset: SynthesizedTonePreset): void {
		playSynthesizedToneOnBus(preset, settings.isMuted)
	}

	function playRisingPop(comboCount: number): void {
		playRisingPopOnBus(comboCount, settings.isMuted)
	}

	function playCountdownTone(isGo: boolean): void {
		playCountdownToneOnBus(isGo, settings.isMuted)
	}

	return {
		unlockAudioEngine,
		preloadSounds,
		playSound,
		getSoundDurationSeconds,
		playSynthesizedTone,
		playRisingPop,
		playCountdownTone,
	}
}
