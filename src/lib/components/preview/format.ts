import type { Skill, SkillLevel } from '#lib/cv/types.js';
import type { MessageKey } from '#lib/i18n/index.js';

export function formatMonthYear(iso: string, locale = 'it'): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;

	return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'it-IT', {
		month: 'short',
		year: 'numeric'
	}).format(date);
}

export function formatDateRange(
	start: string,
	end: string,
	currentLabel: string,
	locale = 'it'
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
