import {reactive, watch} from 'vue'

interface PreferenceStore<Preferences extends object> {
	readonly preferences: Preferences
	readonly resetPreferences: () => void
}

const preferenceStores = new Map<string, PreferenceStore<object>>()

/**
 * Creates a singleton reactive `localStorage`-persisted preferences store
 * with schema sanitisation and reset support for a mini-game.
 */
export function useGamePreferences<Preferences extends object>(
	storageKey: string,
	defaults: Preferences,
	sanitize: (parsed: Partial<Preferences>) => Preferences,
): PreferenceStore<Preferences> {
	const existingStore = preferenceStores.get(storageKey)
	if(existingStore) {
		return existingStore as PreferenceStore<Preferences>
	}

	function loadStoredPreferences(): Preferences {
		try {
			const rawValue = localStorage.getItem(storageKey)
			if(!rawValue) {
				return {...defaults}
			}
			const parsed = JSON.parse(rawValue) as Partial<Preferences>
			return sanitize(parsed)
		} catch {
			return {...defaults}
		}
	}

	const preferences = reactive<Preferences>(loadStoredPreferences()) as Preferences

	watch(
		preferences,
		(updatedPreferences) => {
			try {
				localStorage.setItem(storageKey, JSON.stringify(updatedPreferences))
			} catch {
				// Ignore storage quota errors in restricted browsing modes
			}
		},
		{deep: true},
	)

	function resetPreferences(): void {
		Object.assign(preferences, defaults)
	}

	const store: PreferenceStore<Preferences> = {
		preferences,
		resetPreferences,
	}
	preferenceStores.set(storageKey, store as PreferenceStore<object>)
	return store
}
