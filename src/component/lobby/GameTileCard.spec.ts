import {mount} from '@vue/test-utils'
import {describe, expect, it} from 'vitest'
import GameTileCard from './GameTileCard.vue'

describe('GameTileCard', () => {
	it('renders the artwork image when imageUrl is provided and falls back to the centred title on error', async() => {
		const wrapper = mount(GameTileCard, {
			props: {
				game: {
					id: 'speed-tap',
					routeName: 'speed-tap',
					title: 'Speed Tap',
					description: 'Tap the target as fast as your fingers can fly in timed or unlimited rounds.',
					accentColor: '#38bdf8',
					borderColor: '#0369a1',
					imageUrl: '/asset/game/speed-tap.png',
				},
			},
		})

		const image = wrapper.find('img.tile-artwork')
		expect(image.exists()).toBe(true)
		expect(wrapper.find('.tile-fallback-title').exists()).toBe(false)

		await image.trigger('error')

		expect(wrapper.find('img.tile-artwork').exists()).toBe(false)
		expect(wrapper.find('.tile-fallback-title').text()).toBe('Speed Tap')
	})

	it('renders the centred fallback title immediately when imageUrl is omitted', () => {
		const wrapper = mount(GameTileCard, {
			props: {
				game: {
					id: 'colour-blocks',
					routeName: 'colour-blocks',
					title: 'Colour Blocks',
					description: 'Game with blocks and colours',
					accentColor: '#34d399',
					borderColor: '#047857',
				},
			},
		})

		expect(wrapper.find('img.tile-artwork').exists()).toBe(false)
		expect(wrapper.find('.tile-fallback-title').text()).toBe('Colour Blocks')
	})
})
