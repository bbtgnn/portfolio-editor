<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import { Button } from '#lib/components/ui/button/index.js';
	import { t } from '#lib/i18n/index.js';

	let {
		index,
		length,
		onMoveUp,
		onMoveDown
	}: {
		index: number;
		length: number;
		onMoveUp: () => void;
		onMoveDown: () => void;
	} = $props();
</script>

<div class="flex items-center gap-1">
	<Button
		type="button"
		variant="outline"
		size="icon-sm"
		aria-label={t('actionMoveUp')}
		disabled={index <= 0}
		onclick={onMoveUp}
	>
		<ChevronUpIcon />
	</Button>
	<Button
		type="button"
		variant="outline"
		size="icon-sm"
		aria-label={t('actionMoveDown')}
		disabled={index >= length - 1}
		onclick={onMoveDown}
	>
		<ChevronDownIcon />
	</Button>
</div>
