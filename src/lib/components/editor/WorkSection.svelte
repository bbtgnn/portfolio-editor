<script lang="ts">
	import { flip } from 'svelte/animate';
	import { tick } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { addWork, cv } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import { createEmptyWork } from './defaults.js';
	import WorkEntry from './WorkEntry.svelte';

	const workExperience = $derived(cv.document.workExperience);

	async function handleAdd(): Promise<void> {
		const id = addWork(createEmptyWork());
		await tick();
		document
			.getElementById(`work-entry-${id}`)
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<section class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-base leading-snug font-medium">{t('sectionWork')}</h2>
		<Button type="button" size="sm" onclick={handleAdd}>
			{t('actionAdd')}
		</Button>
	</div>

	{#if workExperience.length === 0}
		<p class="text-muted-foreground text-sm">{t('emptyList')}</p>
	{:else}
		<div class="space-y-4">
			{#each workExperience as entry, index (entry.id)}
				<div id="work-entry-{entry.id}" animate:flip={{ duration: 250 }}>
					<WorkEntry {entry} {index} length={workExperience.length} />
				</div>
			{/each}
		</div>
	{/if}
</section>
