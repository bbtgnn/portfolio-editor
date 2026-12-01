import type { Education, Skill, WorkExperience } from '#lib/cv/index.js';

export function createEmptyWork(): Omit<WorkExperience, 'id'> {
	return {
		title: '',
		organization: '',
		startDate: '',
		endDate: 'current',
		description: ''
	};
}

export function createEmptyEducation(): Omit<Education, 'id'> {
	return {
		title: '',
		institution: '',
		startDate: '',
		endDate: ''
	};
}

export function createEmptySkill(): Omit<Skill, 'id'> {
	return {
		name: ''
	};
}
