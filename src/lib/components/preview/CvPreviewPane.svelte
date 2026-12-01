<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cv, type CvDocument } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import CvPreview from './CvPreview.svelte';
	import PdfPagesViewer from './PdfPagesViewer.svelte';
	import { buildCvPdfBlob, saveCvPdfBlob, slugifyCvFilename } from './download-pdf.js';

	type Props = {
		document?: CvDocument;
		/** True when the Anteprima tab is selected. */
		active?: boolean;
		class?: string;
	};

	type PreviewStatus = 'idle' | 'generating' | 'ready' | 'error';

	let { document: documentProp, active = false, class: className = '' }: Props = $props();

	let status = $state<PreviewStatus>('idle');
	let objectUrl = $state<string | null>(null);
	let previewError = $state<string | null>(null);
	let downloadError = $state<string | null>(null);
	let downloading = $state(false);

	/** Latest successful PDF bytes; not reactive UI state. */
	let pdfBlob: Blob | null = null;
	/** Mirrors `cv.document.meta.updatedAt` for the blob currently held. */
	let generatedAt: string | null = null;
	let inFlight: Promise<Blob> | null = null;
	let generationToken = 0;

	const busy = $derived(status === 'generating' || downloading);

	function revokeCurrentObjectUrl() {
		if (objectUrl) {
			URL.revokeObjectURL(objectUrl);
			objectUrl = null;
		}
	}

	async function runGeneration(expectedUpdatedAt: string): Promise<Blob> {
		const token = ++generationToken;
		status = 'generating';
		previewError = null;

		const promise = (async () => {
			const element = globalThis.document.getElementById('cv-print-root');
			if (!(element instanceof HTMLElement)) {
				throw new Error('PDF capture element #cv-print-root is missing');
			}
			return buildCvPdfBlob({ element });
		})();

		inFlight = promise;

		try {
			const blob = await promise;

			if (token !== generationToken) {
				return blob;
			}

			pdfBlob = blob;
			revokeCurrentObjectUrl();
			objectUrl = URL.createObjectURL(blob);
			generatedAt = expectedUpdatedAt;
			status = 'ready';
			previewError = null;
			return blob;
		} catch (error) {
			console.error(error);
			if (token === generationToken) {
				previewError = t('previewPdfError');
				status = 'error';
			}
			throw error;
		} finally {
			if (inFlight === promise) {
				inFlight = null;
			}
		}
	}

	$effect(() => {
		const isActive = active;
		const isHydrated = cv.hydrated;
		const updatedAt = cv.document.meta.updatedAt;

		let timer: ReturnType<typeof setTimeout> | undefined;

		if (isActive && isHydrated) {
			if (generatedAt !== updatedAt || !pdfBlob) {
				timer = setTimeout(() => {
					void runGeneration(updatedAt).catch(() => {
						/* previewError set inside runGeneration when token matches */
					});
				}, 400);
			}
		}

		return () => {
			if (timer !== undefined) {
				clearTimeout(timer);
			}
			if (isActive && isHydrated) {
				generationToken += 1;
			}
		};
	});

	onDestroy(() => {
		generationToken += 1;
		if (objectUrl) {
			URL.revokeObjectURL(objectUrl);
		}
	});

	async function handleDownloadPdf() {
		downloadError = null;
		downloading = true;

		try {
			const updatedAt = cv.document.meta.updatedAt;
			let blob: Blob;

			if (pdfBlob && generatedAt === updatedAt) {
				blob = pdfBlob;
			} else if (inFlight) {
				blob = await inFlight;
			} else {
				blob = await runGeneration(updatedAt);
			}

			const fullName =
				documentProp?.personal?.fullName ?? cv.document.personal.fullName ?? '';
			saveCvPdfBlob(blob, slugifyCvFilename(fullName));
		} catch (error) {
			console.error(error);
			downloadError = t('previewDownloadPdfError');
		} finally {
			downloading = false;
		}
	}
</script>

<section class={['cv-preview-pane', className]} aria-label={t('previewTitle')}>
	<div class="cv-preview-pane__toolbar no-print">
		{#if previewError || downloadError}
			<p class="cv-preview-pane__error" role="alert">{previewError ?? downloadError}</p>
		{/if}
		<Button
			type="button"
			variant="outline"
			disabled={busy}
			aria-busy={busy}
			onclick={handleDownloadPdf}
		>
			{busy ? t('previewDownloadPdfGenerating') : t('previewDownloadPdf')}
		</Button>
	</div>

	<div class="cv-preview-pane__frame">
		{#if objectUrl}
			<PdfPagesViewer src={objectUrl} class="cv-preview-pane__viewer" />
		{:else if status === 'generating'}
			<p class="cv-preview-pane__status">{t('previewPdfLoading')}</p>
		{:else if status === 'error' || previewError}
			<p class="cv-preview-pane__status cv-preview-pane__status--error" role="alert">
				{t('previewPdfError')}
			</p>
		{/if}
	</div>

	<div class="cv-preview-pane__capture" aria-hidden="true">
		<CvPreview document={documentProp} />
	</div>
</section>

<style>
	.cv-preview-pane {
		display: flex;
		flex-direction: column;
		min-height: min(70vh, 56rem);
		height: min(80vh, 64rem);
		background:
			linear-gradient(180deg, rgb(250 250 249 / 92%), rgb(245 245 244 / 98%)),
			repeating-linear-gradient(
				-12deg,
				transparent,
				transparent 11px,
				rgb(28 25 23 / 1.5%) 11px,
				rgb(28 25 23 / 1.5%) 12px
			);
		border: 1px solid #e7e5e4;
		border-radius: 0.75rem;
		overflow: hidden;
		position: relative;
	}

	.cv-preview-pane__toolbar {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.75rem;
		padding: 0.85rem 1rem;
		border-bottom: 1px solid #e7e5e4;
		background: rgb(255 255 255 / 72%);
	}

	.cv-preview-pane__error {
		margin: 0;
		margin-right: auto;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #b91c1c;
	}

	.cv-preview-pane__frame {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		padding: 0;
		overflow: hidden;
		background: #e7e5e4;
	}

	.cv-preview-pane__viewer {
		flex: 1;
		min-height: 0;
		width: 100%;
		height: 100%;
	}

	.cv-preview-pane__status {
		margin: auto;
		padding: 1.5rem;
		font-size: 0.875rem;
		line-height: 1.4;
		color: #57534e;
		text-align: center;
	}

	.cv-preview-pane__status--error {
		color: #b91c1c;
	}

	/* Layout-capable offscreen host — never display:none / zero size (html2canvas). */
	.cv-preview-pane__capture {
		position: fixed;
		left: -10000px;
		top: 0;
		width: 210mm;
		pointer-events: none;
	}
</style>
