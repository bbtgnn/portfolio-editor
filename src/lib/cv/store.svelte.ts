import { createId } from './ids.js';
import { parseCvDocument } from './schema.js';
import { createEmptyDocument } from './seed.js';
import { loadDocument, saveDocument } from './storage.js';
import type { CvDocument, Education, Skill, WorkExperience } from './types.js';

let document = $state<CvDocument>(createEmptyDocument());
let hydrated = $state(false);
/** When false, skip auto-persist so corrupt LS is not overwritten by seed. */
let allowPersist = false;

function nowIso(): string {
	return new Date().toISOString();
}

function touchUpdatedAt(): void {
	allowPersist = true;
	document.meta.updatedAt = nowIso();
}

function clampIndex(index: number, length: number): number {
	if (length <= 0) return 0;
	return Math.max(0, Math.min(length - 1, index));
}

function reorderList<T>(list: T[], fromIndex: number, toIndex: number): boolean {
	if (list.length === 0) return false;
	const from = clampIndex(fromIndex, list.length);
	const to = clampIndex(toIndex, list.length);
	if (from === to) return false;
	const [item] = list.splice(from, 1);
	list.splice(to, 0, item!);
	return true;
}

function toPlainDocument(doc: CvDocument): CvDocument {
	return $state.snapshot(doc) as CvDocument;
}

/** Stable reactive facade — do not reassign; mutate via exported methods. */
export const cv = {
	get document(): CvDocument {
		return document;
	},
	get hydrated(): boolean {
		return hydrated;
	}
};

export function getCvDocument(): CvDocument {
	return document;
}

/**
 * Browser-only, idempotent hydration from localStorage.
 * Gates persistence: seed must not overwrite LS before load.
 */
export function hydrateCvStore(): void {
	if (typeof window === 'undefined') return;
	if (hydrated) return;

	const loaded = loadDocument();
	if (loaded.status === 'ok') {
		document = structuredClone(loaded.document);
		allowPersist = true;
	} else if (loaded.status === 'missing') {
		document = createEmptyDocument();
		allowPersist = true;
		saveDocument(toPlainDocument(document));
	} else {
		// Key present but unreadable — keep in-memory empty doc, do not wipe LS.
		allowPersist = false;
	}

	hydrated = true;
}

export function updatePersonal(patch: Partial<CvDocument['personal']>): void {
	Object.assign(document.personal, patch);
	touchUpdatedAt();
}

export function setLocale(locale: 'it' | 'en'): void {
	document.meta.locale = locale;
	touchUpdatedAt();
}

export function addWork(input: Omit<WorkExperience, 'id'> & { id?: string }): string {
	const id = input.id ?? createId();
	document.workExperience.push({ ...input, id });
	touchUpdatedAt();
	return id;
}

export function updateWork(id: string, patch: Partial<Omit<WorkExperience, 'id'>>): void {
	const item = document.workExperience.find((entry) => entry.id === id);
	if (!item) return;
	Object.assign(item, patch);
	touchUpdatedAt();
}

export function removeWork(id: string): void {
	const index = document.workExperience.findIndex((entry) => entry.id === id);
	if (index === -1) return;
	document.workExperience.splice(index, 1);
	touchUpdatedAt();
}

export function reorderWork(fromIndex: number, toIndex: number): void {
	if (!reorderList(document.workExperience, fromIndex, toIndex)) return;
	touchUpdatedAt();
}

export function addEducation(input: Omit<Education, 'id'> & { id?: string }): string {
	const id = input.id ?? createId();
	document.education.push({ ...input, id });
	touchUpdatedAt();
	return id;
}

export function updateEducation(id: string, patch: Partial<Omit<Education, 'id'>>): void {
	const item = document.education.find((entry) => entry.id === id);
	if (!item) return;
	Object.assign(item, patch);
	touchUpdatedAt();
}

export function removeEducation(id: string): void {
	const index = document.education.findIndex((entry) => entry.id === id);
	if (index === -1) return;
	document.education.splice(index, 1);
	touchUpdatedAt();
}

export function reorderEducation(fromIndex: number, toIndex: number): void {
	if (!reorderList(document.education, fromIndex, toIndex)) return;
	touchUpdatedAt();
}

export function addSkill(input: Omit<Skill, 'id'> & { id?: string }): string {
	const id = input.id ?? createId();
	document.skills.push({ ...input, id });
	touchUpdatedAt();
	return id;
}

export function updateSkill(id: string, patch: Partial<Omit<Skill, 'id'>>): void {
	const item = document.skills.find((entry) => entry.id === id);
	if (!item) return;
	Object.assign(item, patch);
	touchUpdatedAt();
}

export function removeSkill(id: string): void {
	const index = document.skills.findIndex((entry) => entry.id === id);
	if (index === -1) return;
	document.skills.splice(index, 1);
	touchUpdatedAt();
}

export function reorderSkills(fromIndex: number, toIndex: number): void {
	if (!reorderList(document.skills, fromIndex, toIndex)) return;
	touchUpdatedAt();
}

export function replaceDocument(doc: CvDocument): void {
	const parsed = parseCvDocument(doc);
	const next = structuredClone(parsed);
	next.meta.updatedAt = nowIso();
	document = next;
	allowPersist = true;
}

export function resetToSeed(): void {
	document = createEmptyDocument();
	allowPersist = true;
}

export function persistNow(): void {
	if (typeof window === 'undefined') return;
	if (!allowPersist) return;
	saveDocument(toPlainDocument(document));
}

// Persist only after hydrate — effects never run on the server.
$effect.root(() => {
	$effect(() => {
		if (!hydrated || !allowPersist) return;
		// Depend on updatedAt (bumped on every mutation) plus structure lengths.
		void document.meta.updatedAt;
		void document.workExperience.length;
		void document.education.length;
		void document.skills.length;
		saveDocument(toPlainDocument(document));
	});
});
