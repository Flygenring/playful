import {mergeConfig, defineConfig} from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
	viteConfig,
	defineConfig({
		test: {
			environment: 'happy-dom',
			pool: 'threads',
			isolate: false,
			globals: false,
			include: ['src/**/*.spec.ts'],
		},
	})
)
