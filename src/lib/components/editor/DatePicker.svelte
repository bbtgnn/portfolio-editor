<script lang="ts">
	import {
		CalendarDate,
		DateFormatter,
		getLocalTimeZone,
		parseDate,
		today,
		type DateValue
	} from '@internationalized/date';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import {
		parseFlexibleDate,
		resolveDisplayLocale
	} from '#lib/components/preview/format.js';
	import { t } from '#lib/i18n/index.js';
	import { cn } from '#lib/utils.js';

	let {
		id,
		value = '',
		disabled = false,
		placeholder = t('datePickerPlaceholder'),
		class: className,
		onValueChange,
		allowClear = true
	}: {
		id?: string;
		value?: string;
		disabled?: boolean;
		placeholder?: string;
		class?: string;
		onValueChange: (iso: string | undefined) => void;
		allowClear?: boolean;
	} = $props();

	let open = $state(false);
	let calendarPlaceholder = $state<DateValue>(today(getLocalTimeZone()));

	const locale = resolveDisplayLocale();
	const formatter = new DateFormatter(locale, {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});

	const currentYear = new Date().getFullYear();
	const years = Array.from({ length: 111 }, (_, index) => currentYear - 100 + index);

	function toCalendarDate(raw: string | undefined): DateValue | undefined {
		const trimmed = raw?.trim();
		if (!trimmed || trimmed === 'current') return undefined;

		try {
			return parseDate(trimmed);
		} catch {
			const flexible = parseFlexibleDate(trimmed);
			if (!flexible) return undefined;
			return new CalendarDate(
				flexible.getFullYear(),
				flexible.getMonth() + 1,
				flexible.getDate()
			);
		}
	}

	/** Transform ISO string ↔ CalendarDate for `bind:value` without an $effect. */
	const selected = {
		get value(): DateValue | undefined {
			return toCalendarDate(value);
		},
		set value(next: DateValue | undefined) {
			const nextKey = next?.toString() ?? '';
			const prevKey = toCalendarDate(value)?.toString() ?? '';
			// Calendar bind often re-writes the current value on mount; ignore no-ops
			// so we don't immediately close the popover.
			if (nextKey === prevKey) {
				if (next) calendarPlaceholder = next;
				return;
			}
			if (next) calendarPlaceholder = next;
			onValueChange(next ? nextKey : undefined);
			open = false;
		}
	};

	const displayLabel = $derived.by(() => {
		const current = toCalendarDate(value);
		if (!current) return undefined;
		return formatter.format(current.toDate(getLocalTimeZone()));
	});

	function handleClear(event: MouseEvent): void {
		event.preventDefault();
		event.stopPropagation();
		onValueChange(undefined);
		open = false;
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger {id} {disabled}>
		{#snippet child({ props })}
			<Button
				{...props}
				type="button"
				variant="outline"
				{disabled}
				class={cn(
					'w-full justify-between font-normal',
					!displayLabel && 'text-muted-foreground',
					className
				)}
				data-empty={!displayLabel}
			>
				<span class="truncate">{displayLabel ?? placeholder}</span>
				<CalendarIcon data-icon="inline-end" class="size-4 opacity-60" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-auto overflow-hidden p-0" align="start">
		<Calendar
			type="single"
			locale={locale}
			captionLayout="dropdown"
			{years}
			bind:value={selected.value}
			bind:placeholder={calendarPlaceholder}
		/>
		{#if allowClear && displayLabel}
			<div class="border-t p-2">
				<Button type="button" variant="ghost" size="sm" class="w-full" onclick={handleClear}>
					{t('datePickerClear')}
				</Button>
			</div>
		{/if}
	</Popover.Content>
</Popover.Root>
