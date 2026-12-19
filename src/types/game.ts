import type {Component} from 'vue'
import type {TileIconShape} from './lobby'

export type GameTitleKey = string

export interface RegisteredGame {
	id: string
	titleKey: GameTitleKey
	accentColor: string
	borderColor: string
	iconShape: TileIconShape
	component: () => Promise<{default: Component}>
}

export interface GameStageProps {
	gameId: string
}
