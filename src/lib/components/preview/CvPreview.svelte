<script lang="ts">
	import { cv, type CvDocument, type Education, type Skill, type WorkExperience } from '#lib/cv/index.js';
	import { t } from '#lib/i18n/index.js';
	import {
		formatDateRange,
		groupSkillsByCategory,
		parseDescriptionLines,
		skillLevelMessageKey
	} from './format.js';

	type Props = {
		document?: CvDocument;
		class?: string;
	};

	let { document: documentProp, class: className = '' }: Props = $props();

	const doc = $derived(documentProp ?? cv.document);

	function isWorkVisible(entry: WorkExperience): boolean {
		return Boolean(
			entry.title.trim() ||
				entry.organization.trim() ||
				entry.description.trim() ||
				entry.location?.trim() ||
				(entry.links && entry.links.length > 0)
		);
	}

	function isEducationVisible(entry: Education): boolean {
		return Boolean(
			entry.title.trim() ||
				entry.institution.trim() ||
				entry.location?.trim() ||
				entry.website?.trim() ||
				entry.startDate.trim() ||
				(entry.endDate !== 'current' && entry.endDate.trim())
		);
	}

	function isSkillVisible(entry: Skill): boolean {
		return Boolean(entry.name.trim());
	}

	const workEntries = $derived(doc.workExperience.filter(isWorkVisible));
	const educationEntries = $derived(doc.education.filter(isEducationVisible));
	const skillEntries = $derived(doc.skills.filter(isSkillVisible));
	const skillGroups = $derived(
		groupSkillsByCategory(skillEntries, t('previewSkillsUncategorized'))
	);

	function formatPersonalDate(iso: string, locale: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;

		return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'it-IT', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		}).format(date);
	}
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,600&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;1,400&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<article id="cv-print-root" class={['cv-sheet', className]} aria-label={t('previewAriaLabel')}>
	<header class="cv-sheet__header">
		{#if doc.personal.fullName.trim()}
			<h1 class="cv-sheet__name">{doc.personal.fullName}</h1>
		{/if}
		<p class="cv-sheet__doc-label">{t('previewDocumentLabel')}</p>
		{#if doc.personal.dateOfBirth || doc.personal.nationality}
			<p class="cv-sheet__meta">
				{#if doc.personal.dateOfBirth}
					<span
						>{t('fieldDateOfBirth')}: {formatPersonalDate(
							doc.personal.dateOfBirth,
							doc.meta.locale
						)}</span
					>
				{/if}
				{#if doc.personal.dateOfBirth && doc.personal.nationality}
					<span aria-hidden="true"> · </span>
				{/if}
				{#if doc.personal.nationality}
					<span>{t('fieldNationality')}: {doc.personal.nationality}</span>
				{/if}
			</p>
		{/if}
	</header>

	{#if workEntries.length > 0}
		<section class="cv-section">
			<h2 class="cv-section__title">{t('sectionWork')}</h2>
			{#each workEntries as entry (entry.id)}
				{@const bullets = parseDescriptionLines(entry.description)}
				<article class="cv-entry">
					<div class="cv-entry__title-row">
						<h3 class="cv-entry__title">{entry.title}</h3>
						<p class="cv-entry__meta">
							{formatDateRange(
								entry.startDate,
								entry.endDate,
								t('previewDateCurrent'),
								doc.meta.locale
							)}
						</p>
					</div>
					{#if entry.organization.trim() || entry.location?.trim()}
						<p class="cv-entry__org">
							{entry.organization}{#if entry.location}<span class="cv-entry__location"
								>{' | '}{entry.location}</span
							>{/if}
						</p>
					{/if}
					{#if bullets.length > 0}
						<ul class="cv-entry__bullets">
							{#each bullets as line (line)}
								<li>{line}</li>
							{/each}
						</ul>
					{/if}
					{#if entry.links && entry.links.length > 0}
						<ul class="cv-entry__links">
							{#each entry.links as link (link.url)}
								<li>
									<a href={link.url} target="_blank" rel="noopener noreferrer"
										>{link.label}</a
									>
								</li>
							{/each}
						</ul>
					{/if}
				</article>
			{/each}
		</section>
	{/if}

	{#if educationEntries.length > 0}
		<section class="cv-section">
			<h2 class="cv-section__title">{t('sectionEducation')}</h2>
			{#each educationEntries as entry (entry.id)}
				<article class="cv-entry">
					<div class="cv-entry__title-row">
						<h3 class="cv-entry__title">{entry.title}</h3>
						<p class="cv-entry__meta">
							{formatDateRange(
								entry.startDate,
								entry.endDate,
								t('previewDateCurrent'),
								doc.meta.locale
							)}
						</p>
					</div>
					{#if entry.institution.trim() || entry.location?.trim()}
						<p class="cv-entry__org">
							{entry.institution}{#if entry.location}<span class="cv-entry__location"
								>{' | '}{entry.location}</span
							>{/if}
						</p>
					{/if}
					{#if entry.website}
						<ul class="cv-entry__links">
							<li>
								<a href={entry.website} target="_blank" rel="noopener noreferrer"
									>{entry.website}</a
								>
							</li>
						</ul>
					{/if}
				</article>
			{/each}
		</section>
	{/if}

	{#if skillEntries.length > 0}
		<section class="cv-section">
			<h2 class="cv-section__title">{t('sectionSkills')}</h2>
			{#each skillGroups as group (group.category)}
				<div class="cv-skills-group">
					<p class="cv-skills-group__label">{group.category}</p>
					<ul class="cv-skills-group__list">
						{#each group.skills as skill (skill.id)}
							<li>
								{skill.name}{#if skill.level}<span class="cv-skill__level">
										({t(skillLevelMessageKey(skill.level))})</span
									>{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>
	{/if}
</article>
