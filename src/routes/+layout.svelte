<script lang="ts">
	import './layout.css';
	import '#lib/components/preview/print.css';
	import favicon from '#lib/assets/favicon.svg';
	import { t } from '#lib/i18n/index.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{t('appName')}</title>
	<meta name="description" content={t('appTagline')} />
</svelte:head>

<div class="bg-background text-foreground flex min-h-svh flex-col">
	<header class="border-border no-print border-b px-4 py-4 sm:px-6">
		<div class="mx-auto flex max-w-7xl items-baseline justify-between gap-4">
			<h1 class="text-lg font-semibold tracking-tight">{t('headerTitle')}</h1>
			<p class="text-muted-foreground hidden text-sm sm:block">{t('appTagline')}</p>
		</div>
	</header>

	<main class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
		{@render children()}
	</main>

	<footer
		class="border-border text-muted-foreground no-print border-t px-4 py-4 text-center text-sm sm:px-6"
	>
		{t('footerHint')}
	</footer>
</div>
