import type { CvDocument } from './types.js';

/** Static seed snapshot; prefer `createSeedDocument()` for a fresh clone with current `updatedAt`. */
export const SEED_CV: CvDocument = {
	meta: {
		locale: 'it',
		updatedAt: '2026-11-01T00:00:00.000Z'
	},
	personal: {
		fullName: 'Giovanni Abbatepaolo',
		dateOfBirth: '1995-08-02',
		nationality: 'Italiana'
	},
	workExperience: [
		{
			id: 'work-01',
			title: 'Professor of Creative Coding and AI',
			organization: 'Accademia di Belle Arti di Perugia',
			startDate: '2024-02-29',
			endDate: 'current',
			location: 'Perugia, Italy',
			description:
				'• Teaching Assignment: 175 teaching hours per academic year; 2 classes (1st- and 2nd-year Brand Design programmes).\n• Teaching Subjects: Websites and Applications; Artificial Intelligence and Agentic Development.'
		},
		{
			id: 'work-02',
			title: 'Senior Frontend Developer',
			organization: 'Dyne.org / Forkbomb',
			startDate: '2022-09-30',
			endDate: 'current',
			description:
				'• UX design and development for the Credimi and Attesta applications.',
			links: [
				{ label: 'Credimi', url: 'https://credimi.io/' },
				{ label: 'Attesta', url: 'https://attesta.apps.forkbomb.eu/' }
			]
		},
		{
			id: 'work-03',
			title: 'Programming and Graphic Design Workshop Instructor',
			organization: 'Freelance',
			startDate: '2018-11-30',
			endDate: 'current',
			description:
				'• Since 2018, delivering workshops in various Italian cities (including Bari, Catania, Novara, Matera, Frosinone, Rome, Macerata and Ascoli Piceno), as well as online.\n• Topics: graphic design, typography, programming, information architecture and artificial intelligence.'
		},
		{
			id: 'work-04',
			title: 'Developer and Designer',
			organization: 'Freelance',
			startDate: '2015-11-30',
			endDate: 'current',
			description:
				'• Areas of work: graphic design, programming, UI/UX design, information architecture.\n• Relevant project: UI/UX design of a dashboard for Restor, a Swiss NGO focused on reforestation.'
		},
		{
			id: 'work-05',
			title: 'Technical and Management Consultant',
			organization: 'La Scuola Open Source',
			startDate: '2022-01-31',
			endDate: '2026-01-31',
			location: 'Bari, Italy',
			description:
				'• Coordination of the education department and workshop organization\n• Internal communications and information architecture for the cooperative\n• Development of an open-source management system for events, resources, registrations, and bookings\n• Project management for web development'
		},
		{
			id: 'work-06',
			title: 'UI/UX Designer',
			organization: 'Axant',
			startDate: '2021-04-30',
			endDate: '2021-10-31',
			location: 'Italy',
			description:
				'• Designed study software that links information collected from texts into conceptual maps.'
		},
		{
			id: 'work-07',
			title: 'Web Developer and Information Architect',
			organization: 'FF3300',
			startDate: '2020-09-30',
			endDate: '2021-03-31',
			location: 'Bari, Italy',
			description:
				'• Information architecture design, CMS and frontend development for Società Campana Beni Culturali.',
			links: [{ label: 'SCABEC', url: 'https://www.scabec.it' }]
		},
		{
			id: 'work-08',
			title: 'Graphic Designer',
			organization: 'Studio Francesco Ardito',
			startDate: '2015-09-01',
			endDate: '2016-10-31',
			description: '• Brand identity design for local businesses.'
		}
	],
	education: [
		{
			id: 'edu-01',
			title: "Bachelor's Degree in Graphic Design and Visual Communication",
			institution: 'ISIA Urbino',
			startDate: '2016-01-01',
			endDate: '2020-07-16',
			location: 'Italy',
			website: 'https://isiaurbino.net/'
		},
		{
			id: 'edu-02',
			title: 'High School Diploma in Science',
			institution: 'Liceo Scientifico "S. Simone"',
			startDate: '2008-12-31',
			endDate: '2014-12-30',
			location: 'Conversano, Italy',
			website: 'https://www.liceosimonemorea.edu.it/'
		}
	],
	skills: [
		{ id: 'skill-01', name: 'TypeScript', level: 'avanzato', category: 'Linguaggi' },
		{ id: 'skill-02', name: 'JavaScript', level: 'esperto', category: 'Linguaggi' },
		{ id: 'skill-03', name: 'HTML/CSS', level: 'esperto', category: 'Linguaggi' },
		{ id: 'skill-04', name: 'Svelte/SvelteKit', level: 'avanzato', category: 'Frontend' },
		{ id: 'skill-05', name: 'React', level: 'intermedio', category: 'Frontend' },
		{ id: 'skill-06', name: 'UI/UX design', level: 'avanzato', category: 'Design' },
		{
			id: 'skill-07',
			name: 'Information architecture',
			level: 'avanzato',
			category: 'Design'
		},
		{ id: 'skill-08', name: 'Creative coding', level: 'avanzato', category: 'Pratiche' },
		{
			id: 'skill-09',
			name: 'AI/agentic workflows',
			level: 'intermedio',
			category: 'Pratiche'
		},
		{
			id: 'skill-10',
			name: 'Workshop facilitation',
			level: 'avanzato',
			category: 'Pratiche'
		}
	]
};

function deepClone<T>(value: T): T {
	if (typeof structuredClone === 'function') {
		return structuredClone(value);
	}
	return JSON.parse(JSON.stringify(value)) as T;
}

export function createSeedDocument(): CvDocument {
	const doc = deepClone(SEED_CV);
	doc.meta.updatedAt = new Date().toISOString();
	return doc;
}

/** Blank CV used for first visit and reset. */
export function createEmptyDocument(): CvDocument {
	return {
		meta: {
			locale: 'it',
			updatedAt: new Date().toISOString()
		},
		personal: {
			fullName: ''
		},
		workExperience: [],
		education: [],
		skills: []
	};
}
