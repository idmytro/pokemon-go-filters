# pokemon-go-filters

Конструктор поисковых строк для Pokemon Go. SvelteKit + Cloudflare Workers.

```sh
npm run dev      # разработка (локальная база)
npm run dev:remote  # разработка с настоящей базой (после деплоя и cf auth login)
npm test         # тесты
npm run build    # сборка
npm run preview  # проверка сборки локально
npm run deploy   # сборка и деплой (первый раз: npx cf auth login)
```

Фильтры описаны в `src/lib/filters.ts`.

Списки номеров (`/lists`) синхронизируются через Cloudflare D1 по коду из самой страницы.
База создаётся автоматически при первом деплое.
