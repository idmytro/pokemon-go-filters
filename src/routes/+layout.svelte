<script lang="ts">
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<main>
	<nav>
		<a href="/" aria-current={page.url.pathname === '/' ? 'page' : undefined}>Фильтры</a>
		<a href="/lists" aria-current={page.url.pathname === '/lists' ? 'page' : undefined}>
			Мои списки
		</a>
	</nav>
	{@render children()}
</main>

<style>
	:global(:root) {
		color-scheme: light dark;
	}
	:global(body) {
		margin: 0;
		font-family: system-ui, sans-serif;
	}
	:global(button, input, select, textarea) {
		padding: 0.5rem;
		font: inherit;
	}
	main {
		max-width: 32rem;
		margin: 0 auto;
		padding: 1rem;
	}
	nav {
		display: flex;
		gap: 1rem;
	}
	nav a[aria-current] {
		font-weight: bold;
		text-decoration: none;
	}
</style>
