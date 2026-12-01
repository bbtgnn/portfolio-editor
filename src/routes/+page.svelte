<script lang="ts">
	import { onMount } from 'svelte';
	import {
		EducationSection,
		PersonalSection,
		WorkSection
	} from '#lib/components/editor/index.js';
	import { CvPreviewPane } from '#lib/components/preview/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { cv, hydrateCvStore } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';

	type WorkspaceTab = 'personal' | 'work' | 'education' | 'preview';

	const TAB_STORAGE_KEY = 'cv-composer:active-tab:v1';
	const WORKSPACE_TABS = ['personal', 'work', 'education', 'preview'] as const;

	function isWorkspaceTab(value: string): value is WorkspaceTab {
		return (WORKSPACE_TABS as readonly string[]).includes(value);
	}

	function readStoredTab(): WorkspaceTab {
		if (typeof window === 'undefined') return 'personal';

		const hash = window.location.hash.replace(/^#/, '');
		if (isWorkspaceTab(hash)) return hash;

		try {
			const raw = window.localStorage.getItem(TAB_STORAGE_KEY);
			if (raw && isWorkspaceTab(raw)) return raw;
		} catch {
			/* ignore quota / privacy mode */
		}

		return 'personal';
	}

	function persistTab(tab: WorkspaceTab): void {
		if (typeof window === 'undefined') return;

		try {
			window.localStorage.setItem(TAB_STORAGE_KEY, tab);
		} catch {
			/* ignore */
		}

		const nextHash = `#${tab}`;
		if (window.location.hash !== nextHash) {
			window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
		}
	}

	let activeTab = $state<WorkspaceTab>('personal');
	/** Prevent writing the SSR default over a previously saved tab. */
	let allowTabPersist = $state(false);

	onMount(() => {
		activeTab = readStoredTab();
		persistTab(activeTab);
		allowTabPersist = true;
		hydrateCvStore();
	});

	$effect(() => {
		const tab = activeTab;
		if (!allowTabPersist) return;
		persistTab(tab);
	});
</script>

{#if !cv.hydrated}
	<p class="text-muted-foreground text-sm">{t('editorLoading')}</p>
{:else}
	<div class="cv-workspace space-y-6">
		<div class="no-print">
			<Tabs.Root bind:value={activeTab}>
				<Tabs.List
					variant="line"
					class="no-print h-auto w-full flex-wrap justify-start gap-1"
				>
					<Tabs.Trigger value="personal">{t('tabPersonal')}</Tabs.Trigger>
					<Tabs.Trigger value="work">{t('tabWork')}</Tabs.Trigger>
					<Tabs.Trigger value="education">{t('tabEducation')}</Tabs.Trigger>
					<Tabs.Trigger value="preview">{t('tabPreview')}</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="personal" class="no-print mt-4 outline-none">
					<PersonalSection />
				</Tabs.Content>
				<Tabs.Content value="work" class="no-print mt-4 outline-none">
					<WorkSection />
				</Tabs.Content>
				<Tabs.Content value="education" class="no-print mt-4 outline-none">
					<EducationSection />
				</Tabs.Content>
				<!-- Preview pane is always mounted below for print; this panel is a11y-only -->
				<Tabs.Content value="preview" class="no-print"></Tabs.Content>
			</Tabs.Root>
		</div>

		<!-- Always mounted so #cv-print-root stays layout-capable for print/capture from any tab -->
		<div
			class="cv-preview-print-host"
			data-active={activeTab === 'preview' ? 'true' : 'false'}
			aria-hidden={activeTab !== 'preview'}
		>
			<CvPreviewPane active={activeTab === 'preview'} />
		</div>
	</div>
{/if}

<style>
	/* Inactive: park offscreen without display:none so capture DOM can still lay out.
	   Avoid overflow:hidden / transform (those can clip fixed descendants). */
	@media screen {
		.cv-preview-print-host:not([data-active='true']) {
			position: fixed;
			left: -10000px;
			top: 0;
			width: 210mm;
			height: 0;
			overflow: visible;
			pointer-events: none;
			margin: 0;
			padding: 0;
			border: 0;
		}
	}
</style>
