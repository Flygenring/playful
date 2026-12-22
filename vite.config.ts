import {fileURLToPath, URL} from 'node:url'
import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'

const VIEW_CHUNK_MODULES = Array.of(
	'/src/view/Home.vue',
	'/src/view/Game.vue',
	'/src/component/GameHud.vue',
)

const CONTROL_CHUNK_MODULES = Array.of(
	'/src/component/control/PillSwitch.vue',
	'/src/component/control/SettingsGear.vue',
)

export default defineConfig({
	base: './',
	plugins: [vue()],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		cssCodeSplit: false,
		rollupOptions: {
			output: {
				manualChunks: (moduleId) => {
					const normalisedId = moduleId.split('?')[0]?.replaceAll('\\', '/') ?? ''

					if(VIEW_CHUNK_MODULES.some((suffix) => normalisedId.endsWith(suffix))) {
						return 'views'
					}

					if(CONTROL_CHUNK_MODULES.some((suffix) => normalisedId.endsWith(suffix))) {
						return 'controls'
					}

					return undefined
				},
				assetFileNames: (assetInfo) => {
					const originalPaths = assetInfo.originalFileNames ?? []
					const assetName = assetInfo.names?.[0] ?? ''

					const isFont = /\.(woff2?|ttf|otf|eot)$/i.test(assetName)
					if(isFont) {
						return 'assets/font/[name][extname]'
					}

					const isGameTile = originalPaths.some((filePath) =>
						filePath.replaceAll('\\', '/').includes('src/assets/game/'),
					)
					if(isGameTile) {
						return 'assets/game/[name][extname]'
					}

					return 'assets/[name]-[hash][extname]'
				},
			},
		},
	},
})
