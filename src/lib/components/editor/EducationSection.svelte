<script lang="ts">
	import { flip } from 'svelte/animate';
	import { tick } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { addEducation, cv } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import { createEmptyEducation } from './defaults.js';
	import EducationEntry from './EducationEntry.svelte';

	const education = $derived(cv.document.education);

	async function handleAdd(): Promise<void> {
		const id = addEducation(createEmptyEducation());
		await tick();
		document
			.getElementById(`education-entry-${id}`)
			?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<section class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-base leading-snug font-medium">{t('sectionEducation')}</h2>
		<Button type="button" size="sm" onclick={handleAdd}>
			{t('actionAdd')}
		</Button>
	</div>

	{#if education.length === 0}
		<p class="text-muted-foreground text-sm">{t('emptyList')}</p>
	{:else}
		<div class="space-y-4">
			{#each education as entry, index (entry.id)}
				<div id="education-entry-{entry.id}" animate:flip={{ duration: 250 }}>
					<EducationEntry {entry} {index} length={education.length} />
				</div>
			{/each}
		</div>
	{/if}
</section>
