import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
/** Equal top/bottom PDF page margins (matches screen sheet padding). */
const MARGIN_MM = 16;
const CONTENT_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_MM * 2;
const JPEG_QUALITY = 0.92;

const UNBREAKABLE_SELECTOR = '.cv-entry, .cv-skills-group';
const SECTION_TITLE_SELECTOR = '.cv-section__title';

/** Build a download filename: `cv-{slug}.pdf`, or `cv.pdf` when the name is empty. */
export function slugifyCvFilename(fullName: string): string {
	const slug = fullName
		.trim()
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');

	return slug ? `cv-${slug}.pdf` : 'cv.pdf';
}

type CaptureStyleBackup = {
	border: string;
	boxShadow: string;
	width: string;
	background: string;
	backgroundColor: string;
	paddingTop: string;
	paddingRight: string;
	paddingBottom: string;
	paddingLeft: string;
};

type BreakRange = {
	top: number;
	bottom: number;
};

function prepElementForCapture(element: HTMLElement): CaptureStyleBackup {
	const backup: CaptureStyleBackup = {
		border: element.style.border,
		boxShadow: element.style.boxShadow,
		width: element.style.width,
		background: element.style.background,
		backgroundColor: element.style.backgroundColor,
		paddingTop: element.style.paddingTop,
		paddingRight: element.style.paddingRight,
		paddingBottom: element.style.paddingBottom,
		paddingLeft: element.style.paddingLeft
	};

	element.style.border = 'none';
	element.style.boxShadow = 'none';
	element.style.width = '210mm';
	element.style.background = '#ffffff';
	element.style.backgroundColor = '#ffffff';
	// Vertical margin is applied by jsPDF; keep only horizontal inset in the capture.
	element.style.paddingTop = '0';
	element.style.paddingBottom = '0';
	element.style.paddingLeft = '16mm';
	element.style.paddingRight = '16mm';

	return backup;
}

function restoreElementStyles(element: HTMLElement, backup: CaptureStyleBackup): void {
	element.style.border = backup.border;
	element.style.boxShadow = backup.boxShadow;
	element.style.width = backup.width;
	element.style.background = backup.background;
	element.style.backgroundColor = backup.backgroundColor;
	element.style.paddingTop = backup.paddingTop;
	element.style.paddingRight = backup.paddingRight;
	element.style.paddingBottom = backup.paddingBottom;
	element.style.paddingLeft = backup.paddingLeft;
}

/** Map a DOM rect (viewport) into canvas Y coordinates relative to the capture root. */
function rectToCanvasRange(
	rect: DOMRect,
	rootRect: DOMRect,
	scaleY: number
): BreakRange {
	return {
		top: (rect.top - rootRect.top) * scaleY,
		bottom: (rect.bottom - rootRect.top) * scaleY
	};
}

/**
 * Collect Y-ranges that must not be sliced through, plus title keep-with-next zones
 * so section headings are not left orphaned at the bottom of a page.
 */
function collectBreakAvoidRanges(
	root: HTMLElement,
	canvasHeight: number
): BreakRange[] {
	const rootRect = root.getBoundingClientRect();
	if (rootRect.height <= 0) return [];

	const scaleY = canvasHeight / rootRect.height;
	const ranges: BreakRange[] = [];

	for (const node of root.querySelectorAll(UNBREAKABLE_SELECTOR)) {
		if (!(node instanceof HTMLElement)) continue;
		const range = rectToCanvasRange(node.getBoundingClientRect(), rootRect, scaleY);
		if (range.bottom > range.top) ranges.push(range);
	}

	for (const title of root.querySelectorAll(SECTION_TITLE_SELECTOR)) {
		if (!(title instanceof HTMLElement)) continue;
		const titleRect = title.getBoundingClientRect();
		const titleRange = rectToCanvasRange(titleRect, rootRect, scaleY);

		// Never cut through the title itself.
		ranges.push(titleRange);

		const section = title.closest('.cv-section');
		const nextBlock =
			title.nextElementSibling instanceof HTMLElement
				? title.nextElementSibling
				: section?.querySelector(UNBREAKABLE_SELECTOR);

		if (nextBlock instanceof HTMLElement) {
			const nextRange = rectToCanvasRange(nextBlock.getBoundingClientRect(), rootRect, scaleY);
			// Keep title with the start of the following block (orphan prevention).
			ranges.push({
				top: titleRange.top,
				bottom: Math.max(titleRange.bottom, Math.min(nextRange.top + 1, nextRange.bottom))
			});
		}
	}

	return ranges.sort((a, b) => a.top - b.top || a.bottom - b.bottom);
}

/**
 * Choose the largest Y ≤ idealEnd that does not cut an unbreakable range.
 * Guarantees forward progress when a single block is taller than the content band.
 */
function findSmartBreakY(
	sourceY: number,
	idealEnd: number,
	canvasHeight: number,
	ranges: BreakRange[]
): number {
	const hardEnd = Math.min(idealEnd, canvasHeight);
	if (hardEnd >= canvasHeight) return canvasHeight;

	let breakY = hardEnd;

	// Walk bottom-up so nested/overlapping ranges settle on the earliest safe top.
	for (let i = ranges.length - 1; i >= 0; i -= 1) {
		const range = ranges[i];
		if (range.top >= breakY) continue;
		if (range.bottom <= breakY) continue;

		// Proposed break cuts through this range.
		if (range.top > sourceY + 1) {
			breakY = range.top;
		}
		// else: range starts at/before page top — forced cut (block taller than band)
	}

	if (breakY <= sourceY) {
		return hardEnd;
	}

	return breakY;
}

function addCanvasPages(
	pdf: jsPDF,
	canvas: HTMLCanvasElement,
	breakRanges: BreakRange[]
): void {
	const pxPerMm = canvas.width / A4_WIDTH_MM;
	const contentHeightPx = Math.floor(CONTENT_HEIGHT_MM * pxPerMm);

	let sourceY = 0;
	let pageIndex = 0;

	while (sourceY < canvas.height) {
		const idealEnd = sourceY + contentHeightPx;
		const breakY = findSmartBreakY(sourceY, idealEnd, canvas.height, breakRanges);
		const sliceHeightPx = Math.max(1, Math.ceil(breakY - sourceY));

		const sliceCanvas = document.createElement('canvas');
		sliceCanvas.width = canvas.width;
		sliceCanvas.height = sliceHeightPx;

		const ctx = sliceCanvas.getContext('2d');
		if (!ctx) {
			throw new Error('Unable to create canvas context for PDF slice');
		}

		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
		ctx.drawImage(
			canvas,
			0,
			sourceY,
			canvas.width,
			sliceHeightPx,
			0,
			0,
			canvas.width,
			sliceHeightPx
		);

		const imgData = sliceCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
		const sliceHeightMm = sliceHeightPx / pxPerMm;

		if (pageIndex > 0) {
			pdf.addPage();
		}
		// Place content in the band between equal top/bottom margins.
		pdf.addImage(imgData, 'JPEG', 0, MARGIN_MM, A4_WIDTH_MM, sliceHeightMm);

		sourceY += sliceHeightPx;
		pageIndex += 1;
	}
}

/** Capture the CV element into a PDF blob (same pipeline as download). Does not trigger a download. */
export async function buildCvPdfBlob(options: { element: HTMLElement }): Promise<Blob> {
	const { element } = options;

	if (!(element instanceof HTMLElement)) {
		throw new Error('PDF capture element is missing');
	}

	await document.fonts.ready;

	const styleBackup = prepElementForCapture(element);

	try {
		const canvas = await html2canvas(element, {
			scale: 2,
			useCORS: true,
			allowTaint: false,
			backgroundColor: '#ffffff',
			logging: false,
			scrollX: 0,
			scrollY: 0
		});

		const breakRanges = collectBreakAvoidRanges(element, canvas.height);

		const pdf = new jsPDF({
			orientation: 'portrait',
			unit: 'mm',
			format: 'a4'
		});

		addCanvasPages(pdf, canvas, breakRanges);
		return pdf.output('blob');
	} finally {
		restoreElementStyles(element, styleBackup);
	}
}

/** Trigger a browser download from an existing PDF blob. */
export function saveCvPdfBlob(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.click();
	URL.revokeObjectURL(url);
}

export async function downloadCvPdf(options: {
	element: HTMLElement;
	filename: string;
}): Promise<void> {
	const blob = await buildCvPdfBlob({ element: options.element });
	saveCvPdfBlob(blob, options.filename);
}
