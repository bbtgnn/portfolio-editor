import { isCvDocument } from './schema.js';
import type { CvDocument } from './types.js';

export const CV_STORAGE_KEY = 'cv-composer:document:v2';

export type LoadDocumentResult =
	| { status: 'missing' }
	| { status: 'ok'; document: CvDocument }
	| { status: 'invalid' };

export function loadDocument(): LoadDocumentResult {
	if (typeof window === 'undefined' || !window.localStorage) {
		return { status: 'missing' };
	}

	try {
		const raw = window.localStorage.getItem(CV_STORAGE_KEY);
		if (raw === null) {
			return { status: 'missing' };
		}
		const parsed: unknown = JSON.parse(raw);
		return isCvDocument(parsed) ? { status: 'ok', document: parsed } : { status: 'invalid' };
	} catch {
		return { status: 'invalid' };
	}
}

export function saveDocument(doc: CvDocument): void {
	if (typeof window === 'undefined' || !window.localStorage) {
		return;
	}

	window.localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(doc));
}
