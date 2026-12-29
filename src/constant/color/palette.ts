import {COLOR_TOKENS} from './tokens'

/**
 * Tactile HUD badge colour pairings for the active game stage header.
 */
export const GAME_HUD_PALETTE = {
	exitFill: COLOR_TOKENS.redBase,
	exitHighlight: COLOR_TOKENS.redSoft,
	exitBorder: COLOR_TOKENS.redDeep,
	titleFill: COLOR_TOKENS.greenBase,
	titleHighlight: COLOR_TOKENS.greenSoft,
	titleBorder: COLOR_TOKENS.greenDeep,
	timerCalmFill: COLOR_TOKENS.skySoft,
	timerCalmBorder: COLOR_TOKENS.skyBase,
	timerCalmText: COLOR_TOKENS.skyDeep,
	timerCautionFill: COLOR_TOKENS.amberSoft,
	timerCautionBorder: COLOR_TOKENS.amberBase,
	timerCautionText: COLOR_TOKENS.amberDeep,
	timerUrgentFill: COLOR_TOKENS.redSoft,
	timerUrgentBorder: COLOR_TOKENS.redBase,
	timerUrgentText: COLOR_TOKENS.redDeep,
} as const

/**
 * Tactile cartoon gear colour pairings for the lobby settings trigger.
 */
export const LOBBY_GEAR_PALETTE = {
	bodyFill: COLOR_TOKENS.slateSoft,
	bodyHighlight: COLOR_TOKENS.light,
	bodyBorder: COLOR_TOKENS.slateDeep,
	hubFill: COLOR_TOKENS.light,
} as const

/**
 * Tactile cartoon arrow colour pairings for the lobby scroll triggers.
 */
export const LOBBY_SCROLL_ARROW_PALETTE = {
	bodyFill: COLOR_TOKENS.amberBase,
	bodyHighlight: COLOR_TOKENS.amberSoft,
	bodyBorder: COLOR_TOKENS.amberDeep,
} as const

/**
 * Tactile cartoon badge colour pairings for the lobby help trigger.
 */
export const LOBBY_HELP_PALETTE = {
	bodyFill: COLOR_TOKENS.skyBase,
	bodyHighlight: COLOR_TOKENS.skySoft,
	bodyBorder: COLOR_TOKENS.skyDeep,
} as const

/**
 * Tactile cartoon sky-banner colour pairings for the lobby title sign.
 */
export const LOBBY_TITLE_SIGN_PALETTE = {
	frameFill: COLOR_TOKENS.skyBase,
	frameHighlight: COLOR_TOKENS.skySoft,
	frameBorder: COLOR_TOKENS.skyDeep,
	faceFill: COLOR_TOKENS.white,
	textFill: COLOR_TOKENS.amberBase,
	textStroke: COLOR_TOKENS.amberDeep,
	starFill: COLOR_TOKENS.amberBase,
	starBorder: COLOR_TOKENS.amberDeep,
	pennantCoral: COLOR_TOKENS.redBase,
	pennantMint: COLOR_TOKENS.greenBase,
} as const

/**
 * Shared overlay, plaque, and illustration colour pairings.
 */
export const OVERLAY_PALETTE = {
	defaultTextShadow: COLOR_TOKENS.textShadowDefault,
	plaqueInsetHighlight: COLOR_TOKENS.skySoft,
	plaqueTitleSuccess: COLOR_TOKENS.greenDeep,
	countdownFill: COLOR_TOKENS.amberBase,
	countdownBorder: COLOR_TOKENS.amberDeep,
	countdownText: COLOR_TOKENS.amberDeep,
	resumeOrbBorder: COLOR_TOKENS.tealDeep,
	resumeOrbHighlight: COLOR_TOKENS.tealSoft,
	resumeOrbMid: COLOR_TOKENS.tealBase,
	resumeOrbDeep: COLOR_TOKENS.tealDeep,
	resumeTriangleStroke: COLOR_TOKENS.tealDeep,
	nightSurface: COLOR_TOKENS.indigoSoft,
	nightBorder: COLOR_TOKENS.indigoBase,
	nightTitle: COLOR_TOKENS.indigoDeep,
	nightMessage: COLOR_TOKENS.indigoDeep,
	nightBadgeFill: COLOR_TOKENS.indigoSoft,
	nightBadgeBorder: COLOR_TOKENS.indigoBase,
	dayMoonBackdrop: COLOR_TOKENS.skySoft,
	dayMoonFill: COLOR_TOKENS.skyBase,
	dayMoonBorder: COLOR_TOKENS.skyDeep,
	dayMoonStar: COLOR_TOKENS.amberBase,
	nightMoonBackdrop: COLOR_TOKENS.indigoDeep,
	nightMoonFill: COLOR_TOKENS.amberBase,
	nightMoonBorder: COLOR_TOKENS.amberDeep,
	nightMoonStar: COLOR_TOKENS.amberSoft,
	springCoilFill: COLOR_TOKENS.slateSoft,
	springCoilBack: COLOR_TOKENS.slateBase,
	springCoilHighlight: COLOR_TOKENS.light,
	springCoilBorder: COLOR_TOKENS.slateDeep,
} as const
