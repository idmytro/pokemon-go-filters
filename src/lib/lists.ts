export type List = { id: string; name: string; numbers: string };
export type Account = { id: string; name: string; lists: List[] };
export type Data = { accounts: Account[] };

/** Свободный текст с номерами → поисковая строка игры: `7, 1  150 - 151` → `1,7,150-151` */
export function toQuery(text: string): string {
	const found = text
		.replace(/\s*[-–—]\s*/g, '-')
		.split(/[^\d-]+/)
		.filter((part) => /^\d+(-\d+)?$/.test(part));
	return [...new Set(found)].sort((a, b) => parseInt(a) - parseInt(b)).join(',');
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const hasStrings = (v: Record<string, unknown>, ...keys: string[]) =>
	keys.every((key) => typeof v[key] === 'string');

export function isData(v: unknown): v is Data {
	return (
		isObject(v) &&
		Array.isArray(v.accounts) &&
		v.accounts.every(
			(a) =>
				isObject(a) &&
				hasStrings(a, 'id', 'name') &&
				Array.isArray(a.lists) &&
				a.lists.every((l) => isObject(l) && hasStrings(l, 'id', 'name', 'numbers'))
		)
	);
}
