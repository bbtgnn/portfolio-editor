<script lang="ts">
	import { getLocalTimeZone, today } from '@internationalized/date';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import {
		removeEducation,
		reorderEducation,
		updateEducation,
		type Education
	} from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import DatePicker from './DatePicker.svelte';
	import ReorderControls from './ReorderControls.svelte';

	let {
		entry,
		index,
		length
	}: {
		entry: Education;
		index: number;
		length: number;
	} = $props();

	let previousEndDate = $state('');

	const isCurrent = $derived(entry.endDate === 'current');

	function optionalPatch(value: string): string | undefined {
		const trimmed = value.trim();
		return trimmed === '' ? undefined : value;
	}

	function todayIso(): string {
		return today(getLocalTimeZone()).toString();
	}

	function handleCurrentChange(event: Event): void {
		const checked = (event.currentTarget as HTMLInputElement).checked;
		if (checked) {
			if (entry.endDate !== 'current') {
				previousEndDate = entry.endDate;
			}
			updateEducation(entry.id, { endDate: 'current' });
			return;
		}
		updateEducation(entry.id, { endDate: previousEndDate || todayIso() });
	}

	function handleDelete(): void {
		if (!confirm(t('confirmDelete'))) return;
		removeEducation(entry.id);
	}
</script>

<Card.Root class="overflow-visible">
	<Card.Header>
		<ReorderControls
			{index}
			{length}
			onMoveUp={() => reorderEducation(index, index - 1)}
			onMoveDown={() => reorderEducation(index, index + 1)}
		/>
		<Card.Action>
			<Button type="button" variant="destructive" size="sm" onclick={handleDelete}>
				{t('actionDelete')}
			</Button>
		</Card.Action>
	</Card.Header>
	<Card.Content class="space-y-6">
		<div class="space-y-2">
			<Label for={`edu-title-${entry.id}`}>{t('fieldEduTitle')}</Label>
			<Input
				id={`edu-title-${entry.id}`}
				value={entry.title}
				oninput={(event) => {
					updateEducation(entry.id, { title: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for={`edu-institution-${entry.id}`}>{t('fieldInstitution')}</Label>
			<Input
				id={`edu-institution-${entry.id}`}
				value={entry.institution}
				oninput={(event) => {
					updateEducation(entry.id, { institution: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="grid gap-4 sm:grid-cols-2">
			<div class="space-y-2">
				<Label for={`edu-start-${entry.id}`}>{t('fieldStartDate')}</Label>
				<DatePicker
					id={`edu-start-${entry.id}`}
					value={entry.startDate}
					onValueChange={(iso) => {
						updateEducation(entry.id, { startDate: iso ?? '' });
					}}
				/>
			</div>
			<div class="space-y-2">
				<Label for={`edu-end-${entry.id}`}>{t('fieldEndDate')}</Label>
				<DatePicker
					id={`edu-end-${entry.id}`}
					value={isCurrent ? '' : entry.endDate}
					disabled={isCurrent}
					onValueChange={(iso) => {
						previousEndDate = iso ?? todayIso();
						updateEducation(entry.id, { endDate: iso ?? '' });
					}}
				/>
			</div>
		</div>

		<label class="flex items-center gap-2 text-sm">
			<input
				type="checkbox"
				class="size-4 rounded border"
				checked={isCurrent}
				onchange={handleCurrentChange}
			/>
			<span>{t('fieldCurrentRole')}</span>
		</label>

		<div class="space-y-2">
			<Label for={`edu-location-${entry.id}`}>{t('fieldLocation')}</Label>
			<Input
				id={`edu-location-${entry.id}`}
				value={entry.location ?? ''}
				oninput={(event) => {
					updateEducation(entry.id, { location: optionalPatch(event.currentTarget.value) });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for={`edu-website-${entry.id}`}>{t('fieldWebsite')}</Label>
			<Input
				id={`edu-website-${entry.id}`}
				type="url"
				value={entry.website ?? ''}
				oninput={(event) => {
					updateEducation(entry.id, { website: optionalPatch(event.currentTarget.value) });
				}}
			/>
		</div>
	</Card.Content>
</Card.Root>
