<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import {
		removeSkill,
		reorderSkills,
		updateSkill,
		type Skill,
		type SkillLevel
	} from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import ReorderControls from './ReorderControls.svelte';

	let {
		entry,
		index,
		length
	}: {
		entry: Skill;
		index: number;
		length: number;
	} = $props();

	function optionalPatch(value: string): string | undefined {
		const trimmed = value.trim();
		return trimmed === '' ? undefined : value;
	}

	function handleLevelChange(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		updateSkill(entry.id, {
			level: value === '' ? undefined : (value as SkillLevel)
		});
	}

	function handleDelete(): void {
		if (!confirm(t('confirmDelete'))) return;
		removeSkill(entry.id);
	}
</script>

<Card.Root>
	<Card.Header>
		<ReorderControls
			{index}
			{length}
			onMoveUp={() => reorderSkills(index, index - 1)}
			onMoveDown={() => reorderSkills(index, index + 1)}
		/>
		<Card.Action>
			<Button type="button" variant="destructive" size="sm" onclick={handleDelete}>
				{t('actionDelete')}
			</Button>
		</Card.Action>
	</Card.Header>
	<Card.Content class="space-y-6">
		<div class="space-y-2">
			<Label for={`skill-name-${entry.id}`}>{t('fieldSkillName')}</Label>
			<Input
				id={`skill-name-${entry.id}`}
				value={entry.name}
				oninput={(event) => {
					updateSkill(entry.id, { name: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for={`skill-category-${entry.id}`}>{t('fieldSkillCategory')}</Label>
			<Input
				id={`skill-category-${entry.id}`}
				value={entry.category ?? ''}
				oninput={(event) => {
					updateSkill(entry.id, { category: optionalPatch(event.currentTarget.value) });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for={`skill-level-${entry.id}`}>{t('fieldSkillLevel')}</Label>
			<select
				id={`skill-level-${entry.id}`}
				class="border-input bg-input-bg focus-visible:border-ring focus-visible:ring-ring/50 h-8 w-full rounded-lg border px-2.5 py-1 text-base outline-none focus-visible:ring-3 md:text-sm"
				value={entry.level ?? ''}
				onchange={handleLevelChange}
			>
				<option value="">{t('skillLevelNone')}</option>
				<option value="base">{t('skillLevelBase')}</option>
				<option value="intermedio">{t('skillLevelIntermedio')}</option>
				<option value="avanzato">{t('skillLevelAvanzato')}</option>
				<option value="esperto">{t('skillLevelEsperto')}</option>
			</select>
		</div>
	</Card.Content>
</Card.Root>
