# CV Composer — Roadmap

App: SvelteKit + shadcn-svelte, fully client-side (static adapter). Italian UI. Browser-only persistence. Compose CVs and download PDFs.

**Layout:** same Europass-like data model, cleaner custom visual design (not a Europass clone).  
**PDF:** client-side download via `html2canvas-pro` + `jspdf` (capture `#cv-print-root` → A4 multipage `.pdf`).  
**Seed:** content inspired by the Nov 2026 EN CV sample.

---

## Data model (MVP)

```ts
type CvDocument = {
  meta: { locale: 'it' | 'en'; updatedAt: string }
  personal: {
    fullName: string
    dateOfBirth?: string // ISO or display string
    nationality?: string
  }
  workExperience: WorkExperience[]
  education: Education[]
  skills: Skill[]
}

type WorkExperience = {
  id: string
  title: string
  organization: string
  startDate: string
  endDate: string | 'current'
  location?: string
  description: string // markdown-ish plain text; bullets as lines starting with • or -
  links?: { label: string; url: string }[]
}

type Education = {
  id: string
  title: string
  institution: string
  startDate: string
  endDate: string | 'current'
  location?: string
  website?: string
}

type Skill = {
  id: string
  name: string
  level?: 'base' | 'intermedio' | 'avanzato' | 'esperto' // optional
  category?: string // e.g. "Linguaggi", "Tool"
}
```

Persistence: `localStorage` key + JSON import/export. No server.

---

## MVP issues (execute in order; 3∥4 after 1–2)

| ID | Issue | Depends | Status |
|----|--------|---------|--------|
| **M1** | Scaffold: SvelteKit (static), Tailwind, shadcn-svelte, IT i18n skeleton, base layout | — | done |
| **M2** | Domain types, Zod (or equiv) validation, seed CV, localStorage store + import/export | M1 | done |
| **M3** | Editor UI: personal, work, education, skills (add/edit/reorder/delete) | M2 | done |
| **M4** | Preview pane (custom layout) + print-CSS PDF download | M2 | done |
| **M5** | Integrate editor ↔ preview, seed on first load, Italian copy polish, README | M3, M4 | done |

**MVP done when:** open app → edit seeded CV → live preview updates → Scarica PDF → browser print dialog / save as PDF; refresh keeps data; export/import JSON works.

---

## Post-MVP (nice-to-have, priority order)

1. **P1** Multi-CV gallery (list/create/duplicate/delete) in localStorage  
2. **P2** Drag-and-drop section & entry reordering with clearer affordances  
3. **P3** Richer description editor (bold/links/lists) stored as structured blocks  
4. **P4** EN/IT document locale toggle (section titles + date formatting)  
5. **P5** Extra Europass-adjacent sections: languages, digital skills detail, photo  
6. **P6** Theme / typography presets for the PDF layout  
7. **P7** ATS-friendly plain-text / DOCX export  
8. **P8** Print page-break controls & multi-page preview chrome  
9. **P9** Undo/redo history  
10. **P10** Optional sync (e.g. file System Access API save-to-disk)

---

## Coordination protocol

- Tier-1: project coordinator (this chat)  
- Per issue: tier-2 coordinator → **planner first**, then one or more **implementers**  
- Each sub-task kept under ~150k context  
- Svelte work: use Svelte MCP + `svelte-file-editor` / svelte skills  
- Do not start post-MVP until MVP (M1–M5) is verified
