export type {
	CvDocument,
	CvLink,
	CvMeta,
	CvPersonal,
	Education,
	Skill,
	SkillLevel,
	WorkExperience
} from './types.js';

export {
	cvDocumentSchema,
	cvLinkSchema,
	cvMetaSchema,
	cvPersonalSchema,
	educationSchema,
	isCvDocument,
	parseCvDocument,
	safeParseCvDocument,
	skillLevelSchema,
	skillSchema,
	workExperienceSchema
} from './schema.js';

export { createId } from './ids.js';
export { SEED_CV, createEmptyDocument, createSeedDocument } from './seed.js';
export {
	CV_STORAGE_KEY,
	loadDocument,
	saveDocument,
	type LoadDocumentResult
} from './storage.js';
export {
	documentToJson,
	downloadDocumentJson,
	parseDocumentJson,
	readDocumentFromFile
} from './import-export.js';

export {
	addEducation,
	addSkill,
	addWork,
	cv,
	getCvDocument,
	hydrateCvStore,
	persistNow,
	removeEducation,
	removeSkill,
	removeWork,
	reorderEducation,
	reorderSkills,
	reorderWork,
	replaceDocument,
	resetToSeed,
	setLocale,
	updateEducation,
	updatePersonal,
	updateSkill,
	updateWork
} from './store.svelte.js';
