import {nextTick} from 'vue'
import {beforeEach, describe, expect, it} from 'vitest'
import {useGamePreferences} from './useGamePreferences.ts'

interface DemoGamePreferences {
	difficulty: 'easy' | 'normal'
	sparkles: boolean
}

const DEMO_DEFAULTS: DemoGamePreferences = {
	difficulty: 'easy',
	sparkles: true,
}

function sanitizeDemoPreferences(parsed: Partial<DemoGamePreferences>): DemoGamePreferences {
	return {
		difficulty: parsed.difficulty === 'normal' ? 'normal' : 'easy',
		sparkles: Boolean(parsed.sparkles ?? true),
	}
}

describe('useGamePreferences', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('loads sanitised stored preferences, persists mutations, and resets cleanly', async() => {
		const storageKey = 'playful.demoGame.preferences.v1'
		localStorage.setItem(
			storageKey,
			JSON.stringify({difficulty: 'invalid-level', sparkles: false}),
		)

		const store = useGamePreferences(storageKey, DEMO_DEFAULTS, sanitizeDemoPreferences)
		expect(store.preferences).toEqual({difficulty: 'easy', sparkles: false})

		// Singleton lookup returns the same reactive store instance
		const secondReference = useGamePreferences(storageKey, DEMO_DEFAULTS, sanitizeDemoPreferences)
		expect(secondReference).toBe(store)

		store.preferences.difficulty = 'normal'
		await nextTick()
		expect(JSON.parse(localStorage.getItem(storageKey) ?? '{}')).toEqual({
			difficulty: 'normal',
			sparkles: false,
		})

		store.resetPreferences()
		await nextTick()
		expect(store.preferences).toEqual(DEMO_DEFAULTS)
	})
})
