import { parseCvDocument } from './schema.js';
import type { CvDocument } from './types.js';

const DEFAULT_FILENAME = 'cv-composer.json';

export function documentToJson(doc: CvDocument): string {
	return `${JSON.stringify(doc, null, 2)}\n`;
}

export function parseDocumentJson(text: string): CvDocument {
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		throw new Error('Invalid JSON');
	}
	return parseCvDocument(parsed);
}

export function downloadDocumentJson(doc: CvDocument, filename = DEFAULT_FILENAME): void {
	if (typeof window === 'undefined' || typeof document === 'undefined') {
		return;
	}

	const blob = new Blob([documentToJson(doc)], { type: 'application/json' });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.click();
	URL.revokeObjectURL(url);
}

export function readDocumentFromFile(file: File): Promise<CvDocument> {
	return file.text().then((text) => parseDocumentJson(text));
}
