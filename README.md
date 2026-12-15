# Amaka Florence — JAMB Study Workspace

Offline-ready, single-page JAMB study app. Lessons and question banks are stored locally; no account or backend is required.

## Run locally

From this folder, start a static server:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Open <http://localhost:4173>. The service worker caches the app and the content index for offline use after the first load.

## Topic content

- `curriculum.js` contains the authored lesson notes for all Physics, Chemistry and Biology topics.
- `content/physics`, `content/chemistry` and `content/biology` contain one JSON lesson file per topic (80 total), including examples, formulae, vocabulary, syllabus source and 40 CBT items.
- `content-index.json` is the browser-ready bundle consumed by the single-page app.
- `build-content.cjs` rebuilds the per-topic files and the browser bundle from the curriculum source.

To rebuild the content after editing `curriculum.js`, run `node build-content.cjs`.

The syllabus references link to JAMB's Integrated Brochure and Syllabus System (IBASS). CBT items are original practice questions written for this workspace, not reproduced past papers.
