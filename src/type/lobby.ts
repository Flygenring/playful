export interface LobbyGameEntry {
	id: string
	routeName: string
	title: string
	description: string
	accentColor: string
	borderColor: string
	imageUrl?: string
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
