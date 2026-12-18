/**
 * Creates a deterministic pseudo-random generator from a 32-bit integer seed.
 * Returns floating-point values in the range [0, 1).
 */
export function createSeededRandom(initialSeed: number): () => number {
	let currentState = initialSeed >>> 0

	return () => {
		currentState = (currentState + 0x6d2b79f5) | 0
		let mixed = Math.imul(currentState ^ (currentState >>> 15), 1 | currentState)
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
	}
}
