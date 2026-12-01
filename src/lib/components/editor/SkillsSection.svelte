<script lang="ts">
	import { flip } from 'svelte/animate';
	import { Button } from '#lib/components/ui/button/index.js';
	import { addSkill, cv } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import { createEmptySkill } from './defaults.js';
	import SkillEntry from './SkillEntry.svelte';

	const skills = $derived(cv.document.skills);
</script>

<section class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-base leading-snug font-medium">{t('sectionSkills')}</h2>
		<Button type="button" size="sm" onclick={() => addSkill(createEmptySkill())}>
			{t('actionAdd')}
		</Button>
	</div>

	{#if skills.length === 0}
		<p class="text-muted-foreground text-sm">{t('emptyList')}</p>
	{:else}
		<div class="space-y-4">
			{#each skills as entry, index (entry.id)}
				<div animate:flip={{ duration: 250 }}>
					<SkillEntry {entry} {index} length={skills.length} />
				</div>
			{/each}
		</div>
	{/if}
</section>
