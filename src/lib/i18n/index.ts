import { it, type MessageKey } from './it';

export function t(key: MessageKey): string {
	return it[key];
}

export type { MessageKey };
