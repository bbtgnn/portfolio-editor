import { z } from 'zod';

/** Editable draft strings may be empty while the user is composing. */
const draftString = z.string();

export const cvLinkSchema = z.object({
	label: draftString,
	url: draftString
});

export const skillLevelSchema = z.enum(['base', 'intermedio', 'avanzato', 'esperto']);

export const cvMetaSchema = z.object({
	locale: z.enum(['it', 'en']),
	updatedAt: z.string().min(1)
});

export const cvPersonalSchema = z.object({
	fullName: draftString,
	dateOfBirth: draftString.optional(),
	nationality: draftString.optional()
});

export const workExperienceSchema = z.object({
	id: z.string().min(1),
	title: draftString,
	organization: draftString,
	startDate: draftString,
	endDate: z.union([draftString, z.literal('current')]),
	location: draftString.optional(),
	description: draftString,
	links: z.array(cvLinkSchema).optional()
});

export const educationSchema = z.object({
	id: z.string().min(1),
	title: draftString,
	institution: draftString,
	startDate: draftString,
	endDate: z.union([draftString, z.literal('current')]),
	location: draftString.optional(),
	website: draftString.optional()
});

export const skillSchema = z.object({
	id: z.string().min(1),
	name: draftString,
	level: skillLevelSchema.optional(),
	category: draftString.optional()
});

/** Structural CV document shape; editable fields allow empty draft strings. */
export const cvDocumentSchema = z.object({
	meta: cvMetaSchema,
	personal: cvPersonalSchema,
	workExperience: z.array(workExperienceSchema),
	education: z.array(educationSchema),
	skills: z.array(skillSchema)
});

export type CvLink = z.infer<typeof cvLinkSchema>;
export type SkillLevel = z.infer<typeof skillLevelSchema>;
export type CvMeta = z.infer<typeof cvMetaSchema>;
export type CvPersonal = z.infer<typeof cvPersonalSchema>;
export type WorkExperience = z.infer<typeof workExperienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type CvDocument = z.infer<typeof cvDocumentSchema>;

export function safeParseCvDocument(input: unknown) {
	return cvDocumentSchema.safeParse(input);
}

export function parseCvDocument(input: unknown): CvDocument {
	return cvDocumentSchema.parse(input);
}

export function isCvDocument(input: unknown): input is CvDocument {
	return cvDocumentSchema.safeParse(input).success;
}
