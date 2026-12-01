<script lang="ts">
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import {
		downloadDocumentJson,
		getCvDocument,
		readDocumentFromFile,
		replaceDocument,
		resetToSeed
	} from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import { cn } from '#lib/utils.js';

	let importError = $state('');

	function handleExport(): void {
		downloadDocumentJson(getCvDocument());
	}

	async function handleImport(event: Event): Promise<void> {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		importError = '';

		try {
			const doc = await readDocumentFromFile(file);
			replaceDocument(doc);
		} catch {
			importError = t('toolbarImportError');
		} finally {
			input.value = '';
		}
	}

	function handleReset(): void {
		if (!confirm(t('toolbarResetConfirm'))) return;
		resetToSeed();
		importError = '';
	}
</script>

<div class="space-y-2">
	<div class="flex flex-wrap gap-2">
		<Button type="button" variant="outline" onclick={handleExport}>
			{t('toolbarExport')}
		</Button>
		<label class={cn(buttonVariants({ variant: 'outline' }), 'cursor-pointer')}>
			{t('toolbarImport')}
			<input
				type="file"
				accept="application/json,.json"
				class="sr-only"
				aria-label={t('toolbarImport')}
				onchange={handleImport}
			/>
		</label>
		<Button type="button" variant="destructive" onclick={handleReset}>
			{t('toolbarReset')}
		</Button>
	</div>
	{#if importError}
		<p class="text-destructive text-sm" role="alert">{importError}</p>
	{/if}
</div>
