<script lang="ts">
	import { getLocalTimeZone, today } from '@internationalized/date';
	import type { CvLink, WorkExperience } from '#lib/cv/index.js';
	import { removeWork, reorderWork, updateWork } from '#lib/cv/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { t } from '#lib/i18n/index.js';
	import DatePicker from './DatePicker.svelte';
	import ReorderControls from './ReorderControls.svelte';

	let {
		entry,
		index,
		length
	}: {
		entry: WorkExperience;
		index: number;
		length: number;
	} = $props();

	let previousEndDate = $state('');

	const isCurrent = $derived(entry.endDate === 'current');
	const links = $derived(entry.links ?? []);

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
			updateWork(entry.id, { endDate: 'current' });
			return;
		}
		updateWork(entry.id, { endDate: previousEndDate || todayIso() });
	}

	function setLinks(next: CvLink[]): void {
		updateWork(entry.id, { links: next.length > 0 ? next : undefined });
	}

	function addLink(): void {
		setLinks([...links, { label: '', url: '' }]);
	}

	function updateLink(linkIndex: number, patch: Partial<CvLink>): void {
		setLinks(links.map((link, i) => (i === linkIndex ? { ...link, ...patch } : link)));
	}

	function removeLink(linkIndex: number): void {
		setLinks(links.filter((_, i) => i !== linkIndex));
	}

	function handleDelete(): void {
		if (!confirm(t('confirmDelete'))) return;
		removeWork(entry.id);
	}
</script>

<Card.Root class="overflow-visible">
	<Card.Header>
		<ReorderControls
			{index}
			{length}
			onMoveUp={() => reorderWork(index, index - 1)}
			onMoveDown={() => reorderWork(index, index + 1)}
		/>
		<Card.Action>
			<Button type="button" variant="destructive" size="sm" onclick={handleDelete}>
				{t('actionDelete')}
			</Button>
		</Card.Action>
	</Card.Header>
	<Card.Content class="space-y-6">
		<div class="space-y-2">
			<Label for="work-{entry.id}-title">{t('fieldJobTitle')}</Label>
			<Input
				id="work-{entry.id}-title"
				value={entry.title}
				oninput={(event) => {
					updateWork(entry.id, { title: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for="work-{entry.id}-organization">{t('fieldOrganization')}</Label>
			<Input
				id="work-{entry.id}-organization"
				value={entry.organization}
				oninput={(event) => {
					updateWork(entry.id, { organization: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="grid gap-4 sm:grid-cols-2">
			<div class="space-y-2">
				<Label for="work-{entry.id}-start">{t('fieldStartDate')}</Label>
				<DatePicker
					id="work-{entry.id}-start"
					value={entry.startDate}
					onValueChange={(iso) => {
						updateWork(entry.id, { startDate: iso ?? '' });
					}}
				/>
			</div>
			<div class="space-y-2">
				<Label for="work-{entry.id}-end">{t('fieldEndDate')}</Label>
				<DatePicker
					id="work-{entry.id}-end"
					value={isCurrent ? '' : entry.endDate}
					disabled={isCurrent}
					onValueChange={(iso) => {
						previousEndDate = iso ?? todayIso();
						updateWork(entry.id, { endDate: iso ?? '' });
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
			<Label for="work-{entry.id}-location">{t('fieldLocation')}</Label>
			<Input
				id="work-{entry.id}-location"
				value={entry.location ?? ''}
				oninput={(event) => {
					updateWork(entry.id, { location: optionalPatch(event.currentTarget.value) });
				}}
			/>
		</div>

		<div class="space-y-2">
			<Label for="work-{entry.id}-description">{t('fieldDescription')}</Label>
			<Textarea
				id="work-{entry.id}-description"
				value={entry.description}
				oninput={(event) => {
					updateWork(entry.id, { description: event.currentTarget.value });
				}}
			/>
		</div>

		<div class="space-y-3">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<p class="text-sm font-medium">{t('fieldLinks')}</p>
				<Button type="button" variant="outline" size="sm" onclick={addLink}>
					{t('actionAddLink')}
				</Button>
			</div>

			{#each links as link, linkIndex (linkIndex)}
				<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] items-end gap-3">
					<div class="space-y-2">
						<Label for="work-{entry.id}-link-{linkIndex}-label">{t('fieldLinkLabel')}</Label>
						<Input
							id="work-{entry.id}-link-{linkIndex}-label"
							value={link.label}
							oninput={(event) => {
								updateLink(linkIndex, { label: event.currentTarget.value });
							}}
						/>
					</div>
					<div class="space-y-2">
						<Label for="work-{entry.id}-link-{linkIndex}-url">{t('fieldLinkUrl')}</Label>
						<Input
							id="work-{entry.id}-link-{linkIndex}-url"
							value={link.url}
							oninput={(event) => {
								updateLink(linkIndex, { url: event.currentTarget.value });
							}}
						/>
					</div>
					<Button
						type="button"
						variant="destructive"
						size="sm"
						onclick={() => removeLink(linkIndex)}
					>
						{t('actionDelete')}
					</Button>
				</div>
			{/each}
		</div>
	</Card.Content>
</Card.Root>
