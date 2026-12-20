/**
 * Converts a name string into Title Case while preserving spaces, hyphens, and apostrophes
 * (for example, "anna-marie" becomes "Anna-Marie").
 */
export function toTitleCase(rawText: string): string {
	const trimmed = rawText.trim()
	if(!trimmed) {
		return ''
	}

	return trimmed
		.split(/(\s+|-|')/)
		.map((segment) => {
			if(!segment || /^(\s+|-|')$/.test(segment)) {
				return segment
			}
			const firstCharacter = segment.charAt(0).toLocaleUpperCase()
			const remainingCharacters = segment.slice(1).toLocaleLowerCase()
			return `${firstCharacter}${remainingCharacters}`
		})
		.join('')
}
