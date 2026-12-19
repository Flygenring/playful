import type {Component} from 'vue'
import type {LocaleDictionary} from './locale'
import type {TileIconShape} from './lobby'

export type GameTitleKey = {
	[Key in keyof LocaleDictionary['games']]: LocaleDictionary['games'][Key] extends string ? Key : never
}[keyof LocaleDictionary['games']]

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
