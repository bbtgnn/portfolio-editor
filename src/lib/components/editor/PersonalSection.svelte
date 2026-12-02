<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { cv, updatePersonal } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import DatePicker from './DatePicker.svelte';

	function optionalPatch(value: string): string | undefined {
		const trimmed = value.trim();
		return trimmed === '' ? undefined : value;
	}
</script>

<section class="space-y-4">
	<h2 class="text-base leading-snug font-medium">{t('sectionPersonal')}</h2>

	<Card.Root class="overflow-visible">
		<Card.Content class="space-y-6">
			<div class="space-y-2">
				<Label for="personal-full-name">{t('fieldFullName')}</Label>
				<Input
					id="personal-full-name"
					value={cv.document.personal.fullName}
					oninput={(event) => {
						updatePersonal({ fullName: event.currentTarget.value });
					}}
				/>
			</div>
			<div class="space-y-2">
				<Label for="personal-date-of-birth">{t('fieldDateOfBirth')}</Label>
				<DatePicker
					id="personal-date-of-birth"
					value={cv.document.personal.dateOfBirth ?? ''}
					onValueChange={(iso) => {
						updatePersonal({ dateOfBirth: iso });
					}}
				/>
			</div>
			<div class="space-y-2">
				<Label for="personal-nationality">{t('fieldNationality')}</Label>
				<Input
					id="personal-nationality"
					value={cv.document.personal.nationality ?? ''}
					oninput={(event) => {
						updatePersonal({ nationality: optionalPatch(event.currentTarget.value) });
					}}
				/>
			</div>
		</Card.Content>
	</Card.Root>
</section>
