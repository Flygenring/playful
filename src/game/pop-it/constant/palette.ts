import {COLOR_TOKENS} from '@/constant/color/tokens'
import type {PopItPalette, TargetColorSwatch} from '../types'

export const POP_IT_PALETTE: PopItPalette = {
	backdropTop: COLOR_TOKENS.greenBase,
	backdropBottom: COLOR_TOKENS.greenSoft,
	accentPrimary: COLOR_TOKENS.greenBase,
	accentBorder: COLOR_TOKENS.greenDeep,
	surface: COLOR_TOKENS.white,
	surfaceText: COLOR_TOKENS.greenDeep,
	cardOverlay: COLOR_TOKENS.overlaySoft,
}

export const TARGET_COLOR_SWATCHES: ReadonlyArray<TargetColorSwatch> = Array.of(
	{fill: COLOR_TOKENS.redBase, highlight: COLOR_TOKENS.redSoft, border: COLOR_TOKENS.redDeep},
	{fill: COLOR_TOKENS.amberBase, highlight: COLOR_TOKENS.amberSoft, border: COLOR_TOKENS.amberDeep},
	{fill: COLOR_TOKENS.purpleBase, highlight: COLOR_TOKENS.skySoft, border: COLOR_TOKENS.purpleDeep},
	{fill: COLOR_TOKENS.skyBase, highlight: COLOR_TOKENS.skySoft, border: COLOR_TOKENS.skyDeep},
	{fill: COLOR_TOKENS.orangeBase, highlight: COLOR_TOKENS.amberSoft, border: COLOR_TOKENS.amberDeep},
)

export const FINALE_TARGET_SWATCH: TargetColorSwatch = {
	fill: COLOR_TOKENS.pinkBase,
	highlight: COLOR_TOKENS.pinkSoft,
	border: COLOR_TOKENS.redDeep,
}
