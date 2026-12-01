export const it = {
	appName: 'CV Composer',
	appTagline: 'Componi e scarica il tuo curriculum',
	headerTitle: 'CV Composer',
	footerHint: 'Tutto resta nel browser. Nessun account richiesto.',

	editorLoading: 'Caricamento…',
	editorTitle: 'Editor',
	previewTitle: 'Anteprima',
	previewAriaLabel: 'Anteprima curriculum',
	previewDocumentLabel: 'Curriculum Vitae',
	previewDownloadPdf: 'Scarica PDF',
	previewDownloadPdfGenerating: 'Generazione PDF…',
	previewDownloadPdfError: 'Impossibile generare il PDF. Riprova.',
	previewPdfLoading: 'Generazione anteprima…',
	previewPdfError: "Impossibile generare l'anteprima PDF. Riprova.",
	previewPdfViewerAriaLabel: 'Anteprima PDF del curriculum',
	previewPdfPage: 'Pagina',
	previewDateCurrent: 'in corso',
	previewSkillsUncategorized: 'Altro',

	toolbarExport: 'Esporta JSON',
	toolbarImport: 'Importa JSON',
	toolbarReset: 'Svuota curriculum',
	toolbarImportError: 'File non valido. Seleziona un JSON CV Composer.',
	toolbarResetConfirm:
		'Svuotare il curriculum? Le modifiche non salvate in altro modo andranno perse.',

	sectionPersonal: 'Dati personali',
	sectionWork: 'Esperienza lavorativa',
	sectionEducation: 'Istruzione e formazione',
	sectionSkills: 'Competenze',

	tabPersonal: 'Dati personali',
	tabWork: 'Esperienza',
	tabEducation: 'Istruzione',
	tabSkills: 'Competenze',
	tabPreview: 'Anteprima',

	actionAdd: 'Aggiungi',
	actionDelete: 'Elimina',
	actionMoveUp: 'Sposta su',
	actionMoveDown: 'Sposta giù',
	emptyList: 'Nessuna voce. Aggiungine una.',
	confirmDelete: 'Eliminare questa voce?',

	fieldFullName: 'Nome completo',
	fieldDateOfBirth: 'Data di nascita',
	fieldNationality: 'Nazionalità',

	datePickerPlaceholder: 'Seleziona data',
	datePickerClear: 'Cancella',

	fieldJobTitle: 'Ruolo',
	fieldOrganization: 'Organizzazione',
	fieldStartDate: 'Data inizio',
	fieldEndDate: 'Data fine',
	fieldCurrentRole: 'In corso',
	fieldLocation: 'Luogo',
	fieldDescription: 'Descrizione',
	fieldDescriptionPlaceholder: '• oppure -',
	fieldLinks: 'Link',
	fieldLinkLabel: 'Etichetta',
	fieldLinkUrl: 'URL',
	actionAddLink: 'Aggiungi link',

	fieldEduTitle: 'Titolo di studio',
	fieldInstitution: 'Istituto',
	fieldWebsite: 'Sito web',

	fieldSkillName: 'Competenza',
	fieldSkillLevel: 'Livello',
	fieldSkillCategory: 'Categoria',
	skillLevelNone: '—',
	skillLevelBase: 'Base',
	skillLevelIntermedio: 'Intermedio',
	skillLevelAvanzato: 'Avanzato',
	skillLevelEsperto: 'Esperto'
} as const;

export type MessageKey = keyof typeof it;
