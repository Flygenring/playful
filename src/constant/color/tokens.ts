/**
 * Slimmed master colour scale with at most three deliberate steps per hue
 * (soft, base, deep) plus core neutrals and translucent overlays.
 */
export const COLOR_TOKENS = {
	// Neutrals (Light -> Dark)
	white: '#ffffff',
	light: '#e2e8f0',
	slateSoft: '#94a3b8',
	slateBase: '#475569',
	slateDeep: '#1e293b',
	ink: '#0f172a',
	black: '#000000',

	// Sky Blue
	skySoft: '#bae6fd',
	skyBase: '#38bdf8',
	skyDeep: '#0369a1',

	// Grass Green
	greenSoft: '#86efac',
	greenBase: '#22c55e',
	greenDeep: '#14532d',

	// Sun Gold & Wood
	amberSoft: '#fef08a',
	amberBase: '#facc15',
	amberDeep: '#78350f',

	// Berry Red
	redSoft: '#fca5a5',
	redBase: '#ef4444',
	redDeep: '#7f1d1d',

	// Accent Hues (Orange, Pink, Purple, Teal, Indigo)
	orangeBase: '#f97316',
	pinkSoft: '#fbcfe8',
	pinkBase: '#ec4899',
	purpleBase: '#7c3aed',
	purpleDeep: '#581c87',
	tealSoft: '#99f6e4',
	tealBase: '#14b8a6',
	tealDeep: '#115e59',
	indigoSoft: '#e0e7ff',
	indigoBase: '#6366f1',
	indigoDeep: '#1e1b4b',

	// Translucent Overlays & Shadows
	overlaySoft: 'rgba(15, 23, 42, 0.22)',
	overlayModal: 'rgba(15, 23, 42, 0.78)',
	overlayDark: 'rgba(0, 0, 0, 0.85)',
	textShadowDefault: 'rgba(15, 23, 42, 0.35)',
} as const
