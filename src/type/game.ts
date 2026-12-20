import type {Component} from 'vue'

export interface RegisteredGame {
	id: string
	accentColor: string
	borderColor: string
	imageUrl?: string
	resetScores?: () => void
	component: () => Promise<{default: Component}>
}

export interface GameStageProps {
	gameId: string
}
