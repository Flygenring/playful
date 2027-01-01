import {fileURLToPath, URL} from 'node:url'
import {readFileSync} from 'node:fs'
import {defineConfig, type Plugin} from 'vite'
import vue from '@vitejs/plugin-vue'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
	version?: string
}

const SVG_CHUNK_MODULES = Array.of(
	'/src/component/svg/CrescentMoon.vue',
	'/src/component/svg/DirectionArrow.vue',
	'/src/component/svg/ExitArrow.vue',
	'/src/component/svg/HelpQuestionMark.vue',
	'/src/component/svg/PlayTriangle.vue',
	'/src/component/svg/SceneryCow.vue',
	'/src/component/svg/SceneryPitTent.vue',
	'/src/component/svg/SceneryRaceFlag.vue',
	'/src/component/svg/SceneryTree.vue',
	'/src/component/svg/SettingsCog.vue',
	'/src/component/svg/Sliders.vue',
)

const MODAL_CHUNK_MODULES = Array.of(
	'/src/component/modal/ModalBase.vue',
	'/src/component/modal/GameOptions.vue',
	'/src/component/modal/ParentalGate.vue',
	'/src/component/modal/SettingsGeneral.vue',
	'/src/component/modal/SettingsParental.vue',
	'/src/component/overlay/Cooldown.vue',
	'/src/component/overlay/LevelComplete.vue',
	'/src/component/overlay/NightGuard.vue',
)

const VIEW_CHUNK_MODULES = Array.of(
	'/src/view/Home.vue',
	'/src/view/Game.vue',
	'/src/component/GameHud.vue',
)

const CONTROL_CHUNK_MODULES = Array.of(
	'/src/component/control/PillSwitch.vue',
	'/src/component/TriggerGameOptions.vue',
	'/src/component/TriggerSettings.vue',
	'/src/component/GameStartScreen.vue',
	'/src/component/ConfettiCanvas.vue',
)

function serviceWorkerManifestPlugin(): Plugin {
	return {
		name: 'playful-sw-manifest',
		apply: 'build',
		generateBundle(_options, bundle) {
			const appVersion = packageJson.version ?? '0.0.0'
			const buildTag = `${appVersion}-${Date.now()}`
			const emittedFiles = Object.keys(bundle)
				.filter((fileName) => !fileName.endsWith('.map'))
				.map((fileName) => `./${fileName}`)

			const precacheList = Array.from(
				new Set(['./', './index.html', './manifest.webmanifest', './favicon.ico', ...emittedFiles]),
			)

			const swSource = readFileSync(new URL('./public/worker.js', import.meta.url), 'utf8')
				.replace('// PLAYFUL_SW_VERSION: 0.0.0', `// PLAYFUL_SW_VERSION: ${appVersion}`)
				.replace('\'playful-offline-v1\'', `'playful-offline-${buildTag}'`)
				.replace('self.__APP_VERSION', JSON.stringify(appVersion))
				.replace('self.__PRECACHE_MANIFEST', JSON.stringify(precacheList))

			this.emitFile({
				type: 'asset',
				fileName: 'worker.js',
				source: swSource,
			})
			this.emitFile({
				type: 'asset',
				fileName: 'version.json',
				source: `${JSON.stringify({version: appVersion})}\n`,
			})
		},
	}
}

export default defineConfig({
	base: './',
	define: {
		__APP_VERSION__: JSON.stringify(packageJson.version ?? '0.0.0'),
	},
	plugins: [vue(), serviceWorkerManifestPlugin()],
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

					if(SVG_CHUNK_MODULES.some((suffix) => normalisedId.endsWith(suffix))) {
						return 'assets'
					}

					if(MODAL_CHUNK_MODULES.some((suffix) => normalisedId.endsWith(suffix))) {
						return 'modals'
					}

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
