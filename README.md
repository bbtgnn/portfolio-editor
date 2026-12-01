# CV Composer

App statica lato client per comporre e scaricare un curriculum in formato PDF. Tutto resta nel browser: nessun account e nessun server richiesti.

## Deploy

GitHub Pages: push su `main` attiva `.github/workflows/deploy.yml` (build statica + deploy).  
La `BASE_PATH` del repo viene impostata automaticamente dal workflow.

## Installazione e avvio

```sh
npm install
npm run dev
```

## Build e anteprima

```sh
npm run build
npm run preview
```

Per una build come su GitHub Pages (sottopath del repo):

```sh
BASE_PATH=/portfolio-editor npm run build
```

L’output è una build statica (`adapter-static`) in `build/`.

## Anteprima e PDF

1. Apri l’app e modifica il CV nell’editor: la colonna **Anteprima** mostra il **PDF reale**, generato lato client con lo stesso motore usato per il download (non un foglio HTML separato).
2. Nella colonna Anteprima, clicca **Scarica PDF**.
3. Il browser scarica un file `.pdf` generato lato client (senza server e senza dialogo di stampa).

## Persistenza e JSON

- I dati del CV sono salvati in `localStorage` del browser. Se cancelli i dati del sito, perdi il curriculum salvato.
- **Esporta JSON** / **Importa JSON** nella toolbar dell’editor per fare backup o spostare il CV su un altro browser.
- Alla prima visita il curriculum è vuoto. I dati restano in `localStorage` finché non li cancelli.

## Roadmap

Le idee post-MVP (galleria multi-CV, drag-and-drop, locale EN/IT del documento, ecc.) sono elencate in [ROADMAP.md](./ROADMAP.md) nella sezione **Post-MVP**.
