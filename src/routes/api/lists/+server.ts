import { error, json } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { isData } from '#lib/lists.ts';
import type { RequestHandler } from './$types';

const CODE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_BODY = 100_000;

// Код синхронизации — это и есть доступ, поэтому в базе лежит только его хеш.
async function open(request: Request): Promise<string> {
	const code = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
	if (!CODE.test(code)) error(401, 'Неверный код синхронизации');

	// ponytail: таблица создаётся на лету; перейти на миграции D1, когда схема начнёт меняться
	await env.DB.prepare(
		'CREATE TABLE IF NOT EXISTS docs (id TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL)'
	).run();

	const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
	return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const GET: RequestHandler = async ({ request }) => {
	const id = await open(request);
	const row = await env.DB.prepare('SELECT data, version FROM docs WHERE id = ?')
		.bind(id)
		.first<{ data: string; version: number }>();

	return json(
		{ data: row ? JSON.parse(row.data) : null, version: row?.version ?? 0 },
		{ headers: { 'cache-control': 'no-store' } }
	);
};

export const PUT: RequestHandler = async ({ request }) => {
	const id = await open(request);
	const text = await request.text();
	if (text.length > MAX_BODY) error(413, 'Слишком большие списки');

	let body;
	try {
		body = JSON.parse(text);
	} catch {
		error(400, 'Некорректный JSON');
	}
	if (!isData(body?.data) || !Number.isInteger(body.version)) error(400, 'Некорректные данные');

	// Пишем, только если с момента чтения никто не изменил документ.
	const row = await env.DB.prepare(
		`INSERT INTO docs (id, data, version) VALUES (?1, ?2, 1)
		ON CONFLICT (id) DO UPDATE SET data = ?2, version = version + 1 WHERE version = ?3
		RETURNING version`
	)
		.bind(id, JSON.stringify(body.data), body.version)
		.first<{ version: number }>();

	if (!row) error(409, 'Списки изменены на другом устройстве');
	return json({ version: row.version });
};
