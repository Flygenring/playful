function toKebabCase(identifier: string): string {
	return identifier.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

/**
 * Converts a plain object of colour/style values into `--<prefix>-<kebab-key>`
 * CSS custom properties suitable for binding to a Vue `:style` attribute.
 */
export function buildCssVariables(
	prefix: string,
	entries: Record<string, string>,
): Record<string, string> {
	const variables: Record<string, string> = {}
	for(const entry of Object.entries(entries)) {
		const [key, value] = entry
		variables[`--${prefix}-${toKebabCase(key)}`] = value
	}
	return variables
}
