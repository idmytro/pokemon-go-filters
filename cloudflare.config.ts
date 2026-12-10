import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'pokemon-go-filters',
		compatibilityDate: '2026-12-08',
		workersDev: true,
		previewUrls: true,
		env: {
			DB: bindings.d1({ name: 'pokemon-go-filters' })
		}
	}
});
