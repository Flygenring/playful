import type {BalloonColorSwatch, PopItPalette} from '../types'

export const POP_IT_PALETTE: PopItPalette = {
	backdropTop: '#22c55e',
	backdropBottom: '#86efac',
	accentPrimary: '#16a34a',
	accentBorder: '#14532d',
	surface: '#ffffff',
	surfaceText: '#14532d',
	cardOverlay: 'rgba(20, 83, 45, 0.24)',
}

export const BALLOON_COLOR_SWATCHES: ReadonlyArray<BalloonColorSwatch> = Array.of(
	{fill: '#ef4444', highlight: '#fca5a5', border: '#7f1d1d'},
	{fill: '#facc15', highlight: '#fef08a', border: '#713f12'},
	{fill: '#a855f7', highlight: '#e9d5ff', border: '#581c87'},
	{fill: '#38bdf8', highlight: '#bae6fd', border: '#0c4a6e'},
	{fill: '#fb923c', highlight: '#fed7aa', border: '#7c2d12'},
)

export const FINALE_BALLOON_SWATCH: BalloonColorSwatch = {
	fill: '#ec4899',
	highlight: '#fbcfe8',
	border: '#831843',
}
