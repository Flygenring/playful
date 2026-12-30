import {COLOR_TOKENS} from '@/constant/color/tokens'
import type {AbcSnakePalette, BlockColorSwatch} from '../types'

export const ABC_SNAKE_PALETTE: AbcSnakePalette = {
	backdropTop: COLOR_TOKENS.orangeBase,
	backdropBottom: COLOR_TOKENS.amberBase,
	accentPrimary: COLOR_TOKENS.orangeBase,
	accentBorder: COLOR_TOKENS.amberDeep,
	surface: COLOR_TOKENS.white,
	surfaceText: COLOR_TOKENS.amberDeep,
	cardOverlay: COLOR_TOKENS.overlaySoft,
	snakeBodyFill: COLOR_TOKENS.greenBase,
	snakeBodyHighlight: COLOR_TOKENS.greenSoft,
	snakeBodyBorder: COLOR_TOKENS.ink,
	snakeSpotFill: COLOR_TOKENS.amberBase,
	snakeMouthInterior: COLOR_TOKENS.redDeep,
	snakeTongueFill: COLOR_TOKENS.redBase,
	targetHaloColor: COLOR_TOKENS.white,
}

export const TARGET_BLOCK_SWATCHES: ReadonlyArray<BlockColorSwatch> = Array.of(
	{
		fill: COLOR_TOKENS.skyDeep,
		highlight: COLOR_TOKENS.skyBase,
		border: COLOR_TOKENS.ink,
		text: COLOR_TOKENS.white,
	},
	{
		fill: COLOR_TOKENS.redBase,
		highlight: COLOR_TOKENS.redSoft,
		border: COLOR_TOKENS.ink,
		text: COLOR_TOKENS.white,
	},
	{
		fill: COLOR_TOKENS.amberBase,
		highlight: COLOR_TOKENS.amberSoft,
		border: COLOR_TOKENS.ink,
		text: COLOR_TOKENS.white,
	},
	{
		fill: COLOR_TOKENS.purpleBase,
		highlight: COLOR_TOKENS.indigoSoft,
		border: COLOR_TOKENS.ink,
		text: COLOR_TOKENS.white,
	},
	{
		fill: COLOR_TOKENS.tealBase,
		highlight: COLOR_TOKENS.tealSoft,
		border: COLOR_TOKENS.ink,
		text: COLOR_TOKENS.white,
	},
)
