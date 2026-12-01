<script lang="ts">
	import { tick } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import {
		getDocument,
		GlobalWorkerOptions,
		RenderingCancelledException,
		type PDFDocumentLoadingTask,
		type PDFDocumentProxy,
		type RenderTask
	} from 'pdfjs-dist';
	import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
	import { t } from '#lib/i18n/index.js';

	GlobalWorkerOptions.workerSrc = pdfWorker;

	type Props = {
		/** Blob or object URL string */
		src: Blob | string;
		class?: string;
	};

	type ViewerStatus = 'loading' | 'ready' | 'error';

	let { src, class: className = '' }: Props = $props();

	let status = $state<ViewerStatus>('loading');
	let pageNumbers = $state<number[]>([]);

	/** Bumps on src change / cleanup so stale async work stops applying. */
	let generation = 0;
	let pdfDoc: PDFDocumentProxy | null = null;
	let loadingTask: PDFDocumentLoadingTask | null = null;
	let renderTasks: RenderTask[] = [];
	let lastFitWidth = -1;

	function isRenderCancelled(error: unknown): boolean {
		return (
			error instanceof RenderingCancelledException ||
			(typeof error === 'object' &&
				error !== null &&
				'name' in error &&
				(error as { name: string }).name === 'RenderingCancelledException')
		);
	}

	function cancelRenderTasks() {
		for (const task of renderTasks) {
			try {
				task.cancel();
			} catch {
				/* ignore */
			}
		}
		renderTasks = [];
	}

	async function destroyPdfResources() {
		cancelRenderTasks();

		const task = loadingTask;
		loadingTask = null;
		if (task) {
			try {
				await task.destroy();
			} catch {
				/* ignore */
			}
		}

		const doc = pdfDoc;
		pdfDoc = null;
		if (doc) {
			try {
				await doc.cleanup();
			} catch {
				/* ignore */
			}
		}
	}

	function measureFitWidth(el: HTMLElement): number {
		const styles = getComputedStyle(el);
		const paddingX =
			(Number.parseFloat(styles.paddingLeft) || 0) + (Number.parseFloat(styles.paddingRight) || 0);
		return Math.max(0, el.clientWidth - paddingX);
	}

	/** Wait until Svelte has flushed `{#each}` canvases into the DOM. */
	async function waitForCanvases(
		el: HTMLElement,
		expected: number,
		token: number
	): Promise<NodeListOf<HTMLCanvasElement> | null> {
		for (let attempt = 0; attempt < 12; attempt += 1) {
			await tick();
			if (token !== generation) return null;

			const canvases = el.querySelectorAll<HTMLCanvasElement>('.pdf-pages-viewer__page');
			if (canvases.length >= expected) return canvases;

			await new Promise<void>((resolve) => {
				requestAnimationFrame(() => resolve());
			});
			if (token !== generation) return null;
		}

		const finalCanvases = el.querySelectorAll<HTMLCanvasElement>('.pdf-pages-viewer__page');
		return finalCanvases.length >= expected ? finalCanvases : null;
	}

	async function renderPages(el: HTMLElement, token: number, force = false) {
		const doc = pdfDoc;
		if (!doc || token !== generation) return;

		const fitWidth = measureFitWidth(el);
		if (fitWidth <= 0) return;
		if (!force && fitWidth === lastFitWidth) return;

		const canvases = await waitForCanvases(el, doc.numPages, token);
		if (token !== generation) return;
		if (!canvases) {
			if (force) {
				throw new Error('PDF page canvases failed to mount');
			}
			return;
		}

		cancelRenderTasks();
		lastFitWidth = fitWidth;

		const dpr = window.devicePixelRatio || 1;

		for (let i = 0; i < doc.numPages; i += 1) {
			if (token !== generation) return;

			const page = await doc.getPage(i + 1);
			if (token !== generation) {
				page.cleanup();
				return;
			}

			const unscaledViewport = page.getViewport({ scale: 1 });
			const scale = fitWidth / unscaledViewport.width;
			const viewport = page.getViewport({ scale });

			const canvas = canvases[i];
			if (!canvas) {
				page.cleanup();
				continue;
			}

			const context = canvas.getContext('2d');
			if (!context) {
				page.cleanup();
				continue;
			}

			canvas.width = Math.floor(viewport.width * dpr);
			canvas.height = Math.floor(viewport.height * dpr);
			canvas.style.width = `${viewport.width}px`;
			canvas.style.height = `${viewport.height}px`;

			const transform = dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined;
			const task = page.render({
				canvas,
				canvasContext: context,
				viewport,
				transform
			});
			renderTasks.push(task);

			try {
				await task.promise;
			} catch (error) {
				if (isRenderCancelled(error) || token !== generation) return;
				throw error;
			} finally {
				page.cleanup();
			}
		}
	}

	/** Stable attachment: element once; nested `$effect` reacts to `src`. */
	const pdfRoot: Attachment<HTMLDivElement> = (el) => {
		$effect(() => {
			const currentSrc = src;
			if (currentSrc == null || currentSrc === '') return;

			const token = ++generation;
			let cancelled = false;
			let resizeTimer: ReturnType<typeof setTimeout> | undefined;

			status = 'loading';
			pageNumbers = [];
			lastFitWidth = -1;

			const observer = new ResizeObserver(() => {
				if (resizeTimer !== undefined) clearTimeout(resizeTimer);
				resizeTimer = setTimeout(() => {
					if (cancelled || token !== generation || !pdfDoc) return;
					void renderPages(el, token).catch((error) => {
						if (cancelled || token !== generation || isRenderCancelled(error)) return;
						console.error(error);
						status = 'error';
					});
				}, 120);
			});
			observer.observe(el);

			void (async () => {
				await destroyPdfResources();
				if (cancelled || token !== generation) return;

				try {
					const source =
						typeof currentSrc === 'string'
							? { url: currentSrc }
							: { data: new Uint8Array(await currentSrc.arrayBuffer()) };

					if (cancelled || token !== generation) return;

					loadingTask = getDocument(source);
					const doc = await loadingTask.promise;

					if (cancelled || token !== generation) {
						try {
							await doc.cleanup();
						} catch {
							/* ignore */
						}
						return;
					}

					pdfDoc = doc;
					loadingTask = null;
					pageNumbers = Array.from({ length: doc.numPages }, (_, i) => i + 1);
					status = 'ready';

					await renderPages(el, token, true);
				} catch (error) {
					if (cancelled || token !== generation || isRenderCancelled(error)) return;
					console.error(error);
					status = 'error';
					pageNumbers = [];
				}
			})();

			return () => {
				cancelled = true;
				generation += 1;
				if (resizeTimer !== undefined) clearTimeout(resizeTimer);
				observer.disconnect();
				void destroyPdfResources();
			};
		});
	};
</script>

<div
	class={['pdf-pages-viewer', className]}
	{@attach pdfRoot}
	role="region"
	aria-label={t('previewPdfViewerAriaLabel')}
	aria-busy={status === 'loading'}
>
	{#if status === 'loading' && pageNumbers.length === 0}
		<p class="pdf-pages-viewer__status">{t('previewPdfLoading')}</p>
	{:else if status === 'error' && pageNumbers.length === 0}
		<p class="pdf-pages-viewer__status pdf-pages-viewer__status--error" role="alert">
			{t('previewPdfError')}
		</p>
	{/if}

	{#if pageNumbers.length > 0}
		<div class="pdf-pages-viewer__pages" aria-hidden={status !== 'ready'}>
			{#each pageNumbers as pageNum (pageNum)}
				<canvas
					class="pdf-pages-viewer__page"
					aria-label={`${t('previewPdfPage')} ${pageNum}`}
				></canvas>
			{/each}
		</div>
	{/if}

	{#if status === 'error' && pageNumbers.length > 0}
		<p class="pdf-pages-viewer__status pdf-pages-viewer__status--error" role="alert">
			{t('previewPdfError')}
		</p>
	{/if}
</div>

<style>
	.pdf-pages-viewer {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		overflow: auto;
		padding: 1rem;
		background: transparent;
	}

	.pdf-pages-viewer__pages {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		width: 100%;
	}

	.pdf-pages-viewer__page {
		display: block;
		margin-inline: auto;
		max-width: 100%;
		background: #fff;
		box-shadow:
			0 1px 3px rgb(28 25 23 / 12%),
			0 8px 24px rgb(28 25 23 / 8%);
	}

	.pdf-pages-viewer__status {
		margin: auto;
		padding: 1.5rem;
		font-size: 0.875rem;
		line-height: 1.4;
		color: #57534e;
		text-align: center;
	}

	.pdf-pages-viewer__status--error {
		color: #b91c1c;
	}
</style>
