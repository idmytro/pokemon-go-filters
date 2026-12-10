<script lang="ts">
	import { onMount } from 'svelte';
	import { isData, toQuery, type Account, type Data, type List } from '#lib/lists.ts';

	const KEY = 'pgf-lists';
	type Remote = { data?: unknown; version: number };

	let ready = $state(false);
	let code = $state('');
	let data = $state<Data>({ accounts: [] });
	let accountId = $state('');
	let status = $state('');
	let conflict = $state(false);
	let otherCode = $state('');
	let copied = $state('');

	let account = $derived(data.accounts.find((a) => a.id === accountId) ?? data.accounts[0]);

	// version — версия документа на сервере, dirty — есть неотправленные правки
	let version = 0;
	let dirty = false;
	let edits = 0;
	let busy = false;
	let timer: ReturnType<typeof setTimeout>;

	function persist() {
		localStorage.setItem(KEY, JSON.stringify({ code, data, version, dirty, accountId }));
	}

	function changed() {
		dirty = true;
		edits++;
		persist();
		status = 'Сохранено в браузере…';
		clearTimeout(timer);
		timer = setTimeout(sync, 800);
	}

	async function api(key: string, body?: { data: Data; version: number }) {
		return fetch('/api/lists', {
			method: body ? 'PUT' : 'GET',
			headers: { authorization: `Bearer ${key}` },
			body: body && JSON.stringify(body)
		});
	}

	async function sync() {
		if (busy || conflict) return;
		busy = true;
		const key = code;
		const sent = edits;
		const pushing = dirty;
		try {
			const response = await api(key, pushing ? { data, version } : undefined);
			if (key !== code) return;
			if (response.status === 409) {
				conflict = true;
				status = '';
				return;
			}
			if (!response.ok) throw new Error(String(response.status));
			const result = await response.json<Remote>();

			if (pushing) {
				version = result.version;
				dirty = edits !== sent;
			} else if (edits === sent && isData(result.data)) {
				data = result.data;
				version = result.version;
			}
			persist();
			status = dirty ? status : 'Синхронизировано';
		} catch {
			status = 'Нет синхронизации, изменения сохранены в этом браузере';
			return;
		} finally {
			busy = false;
		}
		// пока шёл запрос, появились новые правки
		if (edits !== sent) sync();
	}

	async function takeServer() {
		dirty = false;
		conflict = false;
		persist();
		await sync();
	}

	async function overwriteServer() {
		const response = await api(code);
		if (!response.ok) return;
		version = (await response.json<Remote>()).version;
		conflict = false;
		dirty = true;
		await sync();
	}

	async function connect() {
		const key = otherCode.trim().toLowerCase();
		const response = await api(key).catch(() => null);
		const result = response?.ok ? await response.json<Remote>() : null;
		if (!result || !isData(result.data)) {
			status = 'По этому коду списки не найдены';
			return;
		}
		if (data.accounts.length && !confirm('Заменить списки в этом браузере списками по этому коду?'))
			return;
		clearTimeout(timer);
		code = key;
		data = result.data;
		version = result.version;
		dirty = false;
		conflict = false;
		accountId = '';
		otherCode = '';
		persist();
		status = 'Синхронизировано';
	}

	async function copy(text: string, id: string) {
		try {
			await navigator.clipboard.writeText(text);
			copied = id;
		} catch {
			status = 'Не удалось скопировать, выделите строку вручную';
		}
	}

	function newList(): List {
		return { id: crypto.randomUUID(), name: 'Нет в покедексе', numbers: '' };
	}

	function addAccount() {
		const added: Account = {
			id: crypto.randomUUID(),
			name: `Аккаунт ${data.accounts.length + 1}`,
			lists: [newList()]
		};
		data.accounts.push(added);
		accountId = added.id;
		changed();
	}

	function removeAccount(target: Account) {
		if (!confirm(`Удалить аккаунт «${target.name}» со всеми списками?`)) return;
		data.accounts = data.accounts.filter((a) => a.id !== target.id);
		accountId = '';
		changed();
	}

	function removeList(owner: Account, target: List) {
		if (!confirm(`Удалить список «${target.name}»?`)) return;
		owner.lists = owner.lists.filter((l) => l.id !== target.id);
		changed();
	}

	onMount(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
			if (saved && isData(saved.data)) {
				({ code, data, version, dirty, accountId } = saved);
			}
		} catch {
			// повреждённая запись: начинаем заново, на сервере копия остаётся
		}
		code ||= crypto.randomUUID();
		persist();
		ready = true;
		sync();

		const resume = () => document.visibilityState === 'visible' && sync();
		document.addEventListener('visibilitychange', resume);
		window.addEventListener('online', resume);
		return () => {
			document.removeEventListener('visibilitychange', resume);
			window.removeEventListener('online', resume);
		};
	});
</script>

<svelte:head>
	<title>Мои списки — Pokemon Go</title>
</svelte:head>

<h1>Мои списки</h1>

{#if ready}
	{#if conflict}
		<div role="alert">
			<p>Списки изменили на другом устройстве. Какую версию оставить?</p>
			<button onclick={takeServer}>С другого устройства</button>
			<button onclick={overwriteServer}>Из этого браузера</button>
		</div>
	{/if}

	<div class="row">
		{#if account}
			<select
				aria-label="Аккаунт"
				value={account.id}
				onchange={(e) => {
					accountId = e.currentTarget.value;
					persist();
				}}
			>
				{#each data.accounts as a (a.id)}
					<option value={a.id}>{a.name}</option>
				{/each}
			</select>
		{/if}
		<button onclick={addAccount}>+ Аккаунт</button>
	</div>

	{#if account}
		<div class="row">
			<input aria-label="Название аккаунта" bind:value={account.name} oninput={changed} />
			<button onclick={() => removeAccount(account)}>Удалить аккаунт</button>
		</div>

		{#each account.lists as list (list.id)}
			{@const query = toQuery(list.numbers)}
			<fieldset>
				<div class="row">
					<input aria-label="Название списка" bind:value={list.name} oninput={changed} />
					<button onclick={() => removeList(account, list)}>Удалить</button>
				</div>
				<textarea
					aria-label="Номера покемонов"
					rows="4"
					placeholder="Номера: 1, 4, 7, 150-151"
					bind:value={list.numbers}
					oninput={() => {
						copied = '';
						changed();
					}}></textarea>
				<div class="row">
					<input readonly aria-label="Строка для поиска в игре" value={query} />
					<button onclick={() => copy(query, list.id)} disabled={!query}>
						{copied === list.id ? 'Скопировано' : 'Копировать'}
					</button>
				</div>
			</fieldset>
		{/each}

		<button
			onclick={() => {
				account.lists.push(newList());
				changed();
			}}>+ Список</button
		>
	{:else}
		<p>Добавьте аккаунт, чтобы создать первый список.</p>
	{/if}

	<p role="status">{status}</p>

	<details>
		<summary>Синхронизация с другим устройством</summary>
		<p>Ваш код. У кого он есть, тот может читать и менять списки.</p>
		<div class="row">
			<input readonly aria-label="Ваш код синхронизации" value={code} />
			<button onclick={() => copy(code, 'code')}>
				{copied === 'code' ? 'Скопировано' : 'Копировать'}
			</button>
		</div>
		<p>Чтобы открыть здесь списки с другого устройства, вставьте его код:</p>
		<form
			class="row"
			onsubmit={(e) => {
				e.preventDefault();
				connect();
			}}
		>
			<input aria-label="Код с другого устройства" bind:value={otherCode} />
			<button disabled={!otherCode.trim()}>Подключить</button>
		</form>
	</details>
{/if}

<style>
	.row {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}
	.row > input,
	.row > select {
		flex: 1;
		min-width: 0;
	}
	fieldset {
		margin: 0 0 1rem;
	}
	textarea {
		box-sizing: border-box;
		width: 100%;
		margin-bottom: 0.5rem;
	}
</style>
