import type {Component} from 'vue'
import type {TileIconShape} from './lobby'

export interface RegisteredGame {
	id: string
	accentColor: string
	borderColor: string
	iconShape: TileIconShape
	component: () => Promise<{default: Component}>
}

export interface GameStageProps {
	gameId: string
}
