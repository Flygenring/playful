export type TileIconShape = 'star' | 'rocket' | 'leaf' | 'cloud' | 'blocks' | 'music'

export interface GameTileTheme {
	accentColor: string
	borderColor: string
	iconShape: TileIconShape
}

export interface LobbyGameEntry {
	id: string
	routeName: string
	title: string
	accentColor: string
	borderColor: string
	iconShape: TileIconShape
}

export interface GameTileCardProps {
	game: LobbyGameEntry
}

export interface ScrollArrowProps {
	direction: 'up' | 'down'
	disabled?: boolean
}

export interface TitleSignProps {
	title: string
}
