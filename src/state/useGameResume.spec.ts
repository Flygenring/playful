import {defineComponent, ref} from 'vue'
import {mount} from '@vue/test-utils'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {GAME_RESUME_THRESHOLD_SECONDS} from '@/constant/interface.ts'
import {MILLISECONDS_PER_SECOND} from '@/constant/time.ts'
import {useGameResume} from './useGameResume.ts'
import {useParentalSession} from '../composable/session/useParentalSession.ts'

interface SampleSnapshot {
	readonly level: number
	readonly score: number
}

describe('useGameResume', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))
		useGameResume().clearGameSnapshot()
		useParentalSession().setGameplayActive(false)
	})

	afterEach(() => {
		useGameResume().clearGameSnapshot()
		useParentalSession().setGameplayActive(false)
		vi.useRealTimers()
	})

	it('peeks snapshots within the 30-second threshold and expires older ones automatically', () => {
		const {saveGameSnapshot, peekGameSnapshot} = useGameResume()

		saveGameSnapshot<SampleSnapshot>('pop-it', {level: 3, score: 45})
		expect(peekGameSnapshot<SampleSnapshot>('other-game')).toBeNull()
		expect(peekGameSnapshot<SampleSnapshot>('pop-it')).toEqual({level: 3, score: 45})

		vi.advanceTimersByTime((GAME_RESUME_THRESHOLD_SECONDS + 1) * MILLISECONDS_PER_SECOND)
		expect(peekGameSnapshot<SampleSnapshot>('pop-it')).toBeNull()
	})

	it('validates, consumes, and discards resumable snapshots via useResumableSnapshot', () => {
		const {saveGameSnapshot, peekGameSnapshot, useResumableSnapshot} = useGameResume()

		saveGameSnapshot<SampleSnapshot>('speed-tap', {level: 1, score: 32})
		const invalidMatch = useResumableSnapshot<SampleSnapshot>(
			'speed-tap',
			(snapshot) => snapshot.score > 100,
		)
		expect(invalidMatch.hasSnapshot.value).toBe(false)

		const validMatch = useResumableSnapshot<SampleSnapshot>(
			'speed-tap',
			(snapshot) => snapshot.score >= 30,
		)
		expect(validMatch.hasSnapshot.value).toBe(true)

		const consumed = validMatch.consumeSnapshot()
		expect(consumed).toEqual({level: 1, score: 32})
		expect(validMatch.hasSnapshot.value).toBe(false)
		expect(peekGameSnapshot('speed-tap')).toBeNull()
	})

	it('binds active gameplay state to phase changes and auto-saves valid snapshots on unmount', async() => {
		const parentalSession = useParentalSession()
		const phase = ref<'start' | 'playing' | 'finished'>('start')
		const currentScore = ref(0)

		const Harness = defineComponent({
			setup() {
				useGameResume().bindRoundLifecycle<'start' | 'playing' | 'finished', SampleSnapshot>({
					gameId: 'star-racer',
					phase,
					isPlayingPhase: (currentPhase) => currentPhase === 'playing',
					canSaveSnapshot: () => phase.value === 'playing' && currentScore.value > 0,
					createSnapshot: () => ({level: 2, score: currentScore.value}),
				})
				return {}
			},
			template: '<div />',
		})

		const wrapper = mount(Harness)
		expect(parentalSession.isGameplayActive.value).toBe(false)

		phase.value = 'playing'
		currentScore.value = 18
		await wrapper.vm.$nextTick()
		expect(parentalSession.isGameplayActive.value).toBe(true)

		wrapper.unmount()
		expect(parentalSession.isGameplayActive.value).toBe(false)
		expect(useGameResume().peekGameSnapshot<SampleSnapshot>('star-racer')).toEqual({
			level: 2,
			score: 18,
		})
	})
})
