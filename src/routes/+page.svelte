<script lang="ts">
	import { buildQuery, groups } from '#lib/filters.ts';

	let selected = $state<string[]>([]);
	let status = $state('');
	let query = $derived(buildQuery(selected));

	async function copy() {
		try {
			await navigator.clipboard.writeText(query);
			status = 'Скопировано';
		} catch {
			status = 'Не удалось скопировать, выделите строку вручную';
		}
	}
</script>

<svelte:head>
	<title>Фильтры Pokemon Go</title>
</svelte:head>

<main>
	<h1>Фильтры Pokemon Go</h1>

	<div onchange={() => (status = '')}>
		{#each groups as group (group.title)}
			<fieldset>
				<legend>{group.title}</legend>
				{#each group.options as option (option.term)}
					<label>
						<input type="checkbox" value={option.term} bind:group={selected} />
						{option.label}
					</label>
				{/each}
			</fieldset>
		{/each}
	</div>

	<div class="result">
		<input readonly value={query} placeholder="Выберите фильтры" aria-label="Строка фильтра" />
		<div class="actions">
			<button onclick={copy} disabled={!query}>Копировать</button>
			<button
				onclick={() => {
					selected = [];
					status = '';
				}}
				disabled={!selected.length}>Сбросить</button
			>
			<span role="status">{status}</span>
		</div>
	</div>
</main>

<style>
	:global(:root) {
		color-scheme: light dark;
	}
	:global(body) {
		margin: 0;
		font-family: system-ui, sans-serif;
	}
	main {
		max-width: 32rem;
		margin: 0 auto;
		padding: 1rem;
	}
	fieldset {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		margin: 0 0 1rem;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0;
	}
	.result {
		position: sticky;
		bottom: 0;
		padding: 0.75rem 0;
		background: Canvas;
	}
	.result > input {
		box-sizing: border-box;
		width: 100%;
		padding: 0.5rem;
		font: 1rem ui-monospace, monospace;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
	button {
		padding: 0.5rem 1rem;
		font: inherit;
	}
</style>
