import {useGamePreferences} from '@/composable/state/useGamePreferences'
import {
	ABC_SNAKE_MODES,
	DEFAULT_ABC_SNAKE_PREFERENCES,
	STORAGE_KEY_ABC_SNAKE_PREFERENCES,
} from '../constant/snake'
import type {AbcSnakeMode, AbcSnakePreferences} from '../types'

function sanitizeAbcSnakePreferences(
	parsed: Partial<AbcSnakePreferences>,
): AbcSnakePreferences {
	const storedMode = ABC_SNAKE_MODES.includes(parsed.gameMode as AbcSnakeMode)
		? (parsed.gameMode as AbcSnakeMode)
		: DEFAULT_ABC_SNAKE_PREFERENCES.gameMode

	return {
		gameMode: storedMode,
		gentleSpeed: Boolean(parsed.gentleSpeed ?? DEFAULT_ABC_SNAKE_PREFERENCES.gentleSpeed),
		showConfetti: Boolean(parsed.showConfetti ?? DEFAULT_ABC_SNAKE_PREFERENCES.showConfetti),
		highlightNextTarget: Boolean(
			parsed.highlightNextTarget ?? DEFAULT_ABC_SNAKE_PREFERENCES.highlightNextTarget,
		),
		spawnBehindSnake: Boolean(
			parsed.spawnBehindSnake ?? DEFAULT_ABC_SNAKE_PREFERENCES.spawnBehindSnake,
		),
	}
}

export function useAbcSnakeSettings() {
	return useGamePreferences<AbcSnakePreferences>(
		STORAGE_KEY_ABC_SNAKE_PREFERENCES,
		DEFAULT_ABC_SNAKE_PREFERENCES,
		sanitizeAbcSnakePreferences,
	)
}
