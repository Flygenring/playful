const APPLICATION_STORAGE_PREFIX = 'playful.'

export interface StoredDataEntry {
	readonly key: string
	readonly value: unknown
}

export function readStoredJson<Value>(storageKey: string): Value | null {
	try {
		const rawValue = localStorage.getItem(storageKey)
		if(rawValue === null) {
			return null
		}
		return JSON.parse(rawValue) as Value
	} catch {
		return null
	}
}

export function writeStoredJson(storageKey: string, value: unknown): void {
	try {
		localStorage.setItem(storageKey, JSON.stringify(value))
	} catch {
		// Ignore storage quota errors in restricted browsing modes
	}
}

export function readStoredNumber(storageKey: string): number {
	try {
		return Number(localStorage.getItem(storageKey)) || 0
	} catch {
		return 0
	}
}

export function writeStoredNumber(storageKey: string, value: number): void {
	try {
		localStorage.setItem(storageKey, String(value))
	} catch {
		// Ignore storage quota errors in restricted browsing modes
	}
}

export function removeStoredKey(storageKey: string): void {
	try {
		localStorage.removeItem(storageKey)
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
}

export function collectStoredApplicationData(): Array<StoredDataEntry> {
	const entries = new Array<StoredDataEntry>()
	try {
		for(let index = 0; index < localStorage.length; index += 1) {
			const key = localStorage.key(index)
			if(!key || !key.startsWith(APPLICATION_STORAGE_PREFIX)) {
				continue
			}
			const rawValue = localStorage.getItem(key)
			if(rawValue === null) {
				continue
			}
			try {
				entries.push({key, value: JSON.parse(rawValue)})
			} catch {
				entries.push({key, value: rawValue})
			}
		}
	} catch {
		// Ignore storage access errors in restricted browsing modes
	}
	return entries.sort((first, second) => first.key.localeCompare(second.key))
}

export function clearAllPlayfulStorageKeys(): void {
	try {
		const keysToRemove = new Array<string>()
		for(let index = 0; index < localStorage.length; index += 1) {
			const key = localStorage.key(index)
			if(key?.startsWith(APPLICATION_STORAGE_PREFIX)) {
				keysToRemove.push(key)
			}
		}
		for(const key of keysToRemove) {
			localStorage.removeItem(key)
		}
	} catch {
		// Ignore storage access errors
	}
}
