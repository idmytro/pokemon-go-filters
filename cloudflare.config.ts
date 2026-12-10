import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => ({
	worker: {
		name: 'pokemon-go-filters',
		compatibilityDate: '2026-12-08',
		workersDev: true,
		previewUrls: true,
		env: {
			// `npm run dev:remote` работает с настоящей базой, обычный `dev` — с локальной
			DB: bindings.d1({ name: 'pokemon-go-filters', dev: { remote: mode === 'remote' } })
		}
	}
}));
