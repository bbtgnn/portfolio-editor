import type { Skill, SkillLevel } from '#lib/cv/types.js';
import type { MessageKey } from '#lib/i18n/index.js';

/** Prefer the browser locale; fall back to document meta (`it` / `en`) or `it-IT`. */
export function resolveDisplayLocale(documentLocale?: string): string {
	if (typeof navigator !== 'undefined') {
		const fromNavigator = navigator.languages?.[0] || navigator.language;
		if (fromNavigator) return fromNavigator;
	}

	if (documentLocale === 'en') return 'en-GB';
	if (documentLocale === 'it') return 'it-IT';
	if (documentLocale?.trim()) return documentLocale;
	return 'it-IT';
}

/** Parse stored dates; treat `YYYY-MM-DD` as a local calendar day (avoid UTC shift). */
export function parseFlexibleDate(value: string): Date | null {
	const trimmed = value.trim();
	if (!trimmed) return null;

	const isoDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
	if (isoDay) {
		const date = new Date(Number(isoDay[1]), Number(isoDay[2]) - 1, Number(isoDay[3]));
		return Number.isNaN(date.getTime()) ? null : date;
	}

	const date = new Date(trimmed);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function formatMonthYear(iso: string, locale?: string): string {
	const date = parseFlexibleDate(iso);
	if (!date) return iso;

	return new Intl.DateTimeFormat(resolveDisplayLocale(locale), {
		month: 'short',
		year: 'numeric'
	}).format(date);
}

export function formatPersonalDate(iso: string, locale?: string): string {
	const date = parseFlexibleDate(iso);
	if (!date) return iso;

	return new Intl.DateTimeFormat(resolveDisplayLocale(locale), {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(date);
}

export function formatDateRange(
	start: string,
	end: string,
	currentLabel: string,
	locale?: string
): string {
	const startLabel = formatMonthYear(start, locale);
	if (end === 'current') {
		return `${startLabel} – ${currentLabel}`;
	}
	return `${startLabel} – ${formatMonthYear(end, locale)}`;
}

/** Split description into bullet lines; strips leading • / - / *. */
export function parseDescriptionLines(text: string): string[] {
	return text
		.split('\n')
		.map((line) => line.replace(/^\s*[•\-*]\s*/, '').trim())
		.filter((line) => line.length > 0);
}

export type SkillGroup = {
	category: string;
	skills: Skill[];
};

export function groupSkillsByCategory(
	skills: Skill[],
	uncategorizedLabel: string
): SkillGroup[] {
	const groups = new Map<string, Skill[]>();
	const order: string[] = [];

	for (const skill of skills) {
		const category = skill.category?.trim() || uncategorizedLabel;
		if (!groups.has(category)) {
			groups.set(category, []);
			order.push(category);
		}
		groups.get(category)!.push(skill);
	}

	return order.map((category) => ({
		category,
		skills: groups.get(category)!
	}));
}

const LEVEL_KEYS = {
	base: 'skillLevelBase',
	intermedio: 'skillLevelIntermedio',
	avanzato: 'skillLevelAvanzato',
	esperto: 'skillLevelEsperto'
} as const satisfies Record<SkillLevel, MessageKey>;

export function skillLevelMessageKey(level: SkillLevel): MessageKey {
	return LEVEL_KEYS[level];
}
