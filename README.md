# Perceptron

A free site to learn in depth how artificial intelligence works: how a model is built, how it learns, how it answers and writes code, and how to use one well. It is a roadmap of fifteen stages, from "what is an LLM" to a small GPT built from scratch and a brain for your own AI, written for a backend engineer who is new to the theory. The site is in Brazilian Portuguese.

**Open it: <https://perceptron-teal.vercel.app>.** There is no account and no analytics. What you mark as done and the notes you write stay in your browser. The fifteen stages are whole: each has its lessons, its curated content, an exercise and questions.

Made by [Daniel Silva](https://github.com/DanielSilva33).

## What you may reuse

- **The code** is under the MIT licence ([`LICENSE`](LICENSE)); what others made is in `THIRD_PARTY/`, with its licence.
- **The lessons and texts** are under CC BY 4.0: use them and teach with them, and name Daniel Silva ([`LICENSE-CONTENT.md`](LICENSE-CONTENT.md), with an example).
- **The classes, videos, articles and papers** the site links to belong to their authors, each on its own terms.

To report an error, suggest a source or send a change: [`CONTRIBUTING.md`](CONTRIBUTING.md).

## State

What the site is and its limits: [`docs/SPEC.md`](docs/SPEC.md).

So far: the fifteen stages whole, the look, the addresses, the gate, the content model, the roadmap, the stage pages and the module that saves the progress. On a stage page he marks what is done and writes a note; there is no control yet to export or import. The library lists every curated item with five filters. The glossary lists the terms with a search, and a term in a lesson opens it at that term. Both show a long list in pages.

## Run

To see the site, run `docker compose up --build` and open <http://127.0.0.1:7740>. Do not use a bare `npm run` for that: it needs the right Node and packages on the machine, it does not send the site's security headers, and it serves another address, so the progress saved there is not the real one. Without `--build`, Docker shows the site as it was at the last build.

| Command | What |
|---|---|
| `docker compose up --build` | the site on <http://127.0.0.1:7740>, this machine only |
| `npm ci && npm run dev` | dev server, to change the code (Node 24) |
| `ULTRON_PLAYWRIGHT=<path to playwright> scripts/check.sh` | the gate: clean install, types, lint, unit tests, build, the same build from only what Docker copies, the shared parts side by side, both walks of the browser smoke. Prints each step's exit code, exits non-zero if any failed, and says which commit it checked. `--skip-npm-ci` reuses `node_modules` |
| `SHOT_DIR=<dir> npm run parts` | the shared parts side by side in every state, measured, and the library and the glossary (132 terms) with sample content. Also saves the screenshots; `parts.png` is [`docs/ui-parts.png`](docs/ui-parts.png) |
| `SHOT_DIR=<dir> npm run smoke` | the full walk, which also saves every page at both widths; [`docs/pages/`](docs/pages) has some of them, new, begun again and done |
| `COMMIT_SHA=$(git rev-parse HEAD) docker compose up --build` | the same site, and `/version.json` names the commit; without it, `unknown` |
| `npm run smoke` | the full walk of the browser smoke, against the local build in `dist/` |
| `npm run smoke-light` | the light walk against the same build, with its requests counted by the server, and what it does when a host blocks it |
| `node scripts/links.mjs` | opens every outside address of the site and lists the ones that did not open or do not show the title we give them, to look at by hand. Needs the internet, so the gate does not run it |
| `SMOKE_URL=http://127.0.0.1:7740/ npm run smoke` | the full walk against a site that runs on this machine, as the container |
| `SMOKE_URL=https://perceptron-teal.vercel.app/ npm run smoke` | the light walk against the public site, or any address that is not this machine |

The smoke has two walks, and the address chooses:

- **The full walk** is for this machine only (`localhost`, `127.*`, `[::1]`, `0.0.0.0`). It loads every page many times, at many widths: hundreds of requests in under a minute, which a host on the internet takes for an attack.
- **The light walk** is for every other address, and nothing gives those the full one. It is one visitor on a desktop, then on a phone. Each loads the site once and then moves inside the page: the commit in `/version.json`, the security headers, every address of the menu with its title, a lesson from the index of its stage (desktop only: a phone has no index), the next page of the glossary, a search there, and a mark that is still there after one reload. A console error, a request to another host or a page wider than the screen fails it. It makes at most 60 requests in all and says how many it made. That number leaves out the few the browser makes by itself for the icon, which Playwright does not report; the gate counts those too, at the server, and holds the whole to 60. `SMOKE_WALK=light` takes it on this machine too.

When the host answers the light walk with a security checkpoint (403 or 429 with `x-vercel-mitigated` or `retry-after`), it stops at once, says so in one line and exits 2. It does not try again, and nothing was learned about the site: wait some minutes before another run.

The parts and the smoke test need a Playwright install and Chrome. Without them the gate fails: a check that did not run is not a pass. The smoke starts the browser before it asks the site anything, and exits 2 when it does not start, as when the host blocks it: the site was not judged. Any other failure is exit 1. `PERCEPTRON_CHROME=<path>` runs another Chrome, `PORT=<port>` serves the site under test there instead of on a free port, `SHOT_DIR=<dir>` saves screenshots.

What the gate does by itself, so new content does not have to edit it:

- The full walk of the smoke does its parts side by side, a few at a time, each with a storage of its own. It opens every stage in the menu, loads every image (lazy ones too), and expects the roadmap's empty state only while there are no stages. Stage pages that are still empty are counted in its summary, not failed.
- It builds a second time in a folder with only what the `Dockerfile` copies and `.dockerignore` lets through, and the two sites must be equal. A new folder the build reads goes in both files.
- It measures the shared parts in the browser (`scripts/parts.mjs`): one height, corner and spacing, and one look for hover, focus and disabled. The smoke measures the size, corner and spacing of controls, cards and pills again on every page. A part or a page that differs fails.
- The full walk runs axe-core on every page at both widths, and again with the menu, an answer, a filter, a tag or a notice open (`scripts/accessibility.mjs`). Any finding fails, whatever its weight. It is a dev dependency under MPL-2.0 and no part of it is in the site. It cannot judge the contrast of the words in a drawing or on a shade: `src/ui/drawings.test.tsx` measures those from the colours.
- It uses the site as he does, at desktop and phone width: a filter and a mark in the library, the answer of a question, the exercise and a note in a stage, and their count on the roadmap after a load.
- `src/content/accents.test.ts` refuses a word with no accent when Portuguese has no such word (`nao`, `licao`). A word that is right both ways (`esta` and `está`) still needs a reader.
- A test that did not run (`skip`, `only`, `todo`, no body), a test with no assertion, and a rule switched off by a comment all fail it. Vitest finds every `*.test.*` and `*.spec.*` file, and `vitest` can be imported only in those.
- Every outside address in `src` must open what its source shows. `src/test/addresses.ts` reads every file but the tests, and what the modules export, and refuses an address that is not whole and unescaped in its file, is not https, holds a user, a port or a character outside plain ASCII, or has a host that looks like another. So write each address as one plain string, never with `+` or `${}`. A new kind of file in `src` fails until the check can read it.

## On the internet

The site is live at <https://perceptron-teal.vercel.app>. Vercel builds it from each push to `main`, as `vercel.json` says: the lock file's packages, the Node of `engines` in `package.json` (the same major as the `Dockerfile`), static files only. `scripts/public.test.ts` fails when its headers are not those of `docker/security-headers.conf`, when the two Node versions differ, or when a file has a home folder, an e-mail address or a key in it.

After a push, `/version.json` gives the commit that is live, and `SMOKE_URL=https://perceptron-teal.vercel.app/ npm run smoke` checks it with the light walk. If the commit is `unknown`, the Vercel project does not expose its system environment variables to the build. The progress is saved per address, so the public site and the local one each keep their own.

## Layout

- `src/text/`: every word the site shows. `pt.ts` is the only language; another one is a file of the type `Text`. ESLint refuses text written in a component.
- `src/content/`: what the site teaches, as data. `types.ts` is the model, `stages/` has one file per stage, `glossary.ts` has the terms. `check.ts` finds the mistakes (a missing or empty field, a repeated id, a broken internal link, an outside link without the date it was checked, more than four essential items, a stage with no lesson, no exercise or fewer than three questions) and `content.test.ts` runs it in the gate. A lesson is made of text, lists, tables and at least one drawing: steps in a line (`diagram`), arrows, lines and points on two axes (`plot`, drawn by `src/components/Plot.tsx`), amounts (`bars`), weights as shades (`grid`) or circles joined by arrows (`network`), the last three from `src/ui`. The check refuses a lesson with none, and a drawing whose words do not say its numbers. A link inside the site is written `[words](glossary:<id>)`, `[words](stage:<id>)` or `[words](lesson:<id>)`.
- `src/lib/router.ts`: the addresses. `#/`, `#/library`, `#/glossary`, `#/glossary/<term>`, `#/stages/<id>`, `#/stages/<id>/<lesson>`, `#/stages/<id>/<item, exercise or question>:<its id>`, and not found for the rest. The filters of the library (`?stage=&type=&language=&level=&done=`), the search of the glossary (`?q=`) and the page of both (`?page=&size=`) come after them.
- `src/lib/progress.ts`: the saved progress, and the only file that touches the browser's storage. Marks, what each stage had when he finished it, the places he marked in order, notes, export, import, and the rules for when a stage is done and what in it is new.
- `src/lib/path.ts`: what the roadmap says of the whole path: the size of a stage, and where he goes on.
- `src/lib/library.ts`, `src/lib/glossary.ts`, `src/lib/pages.ts`: the filters, the search and the pages of a long list.
- `src/views/`: one file per page. `src/components/`: the frame (Shell, Sidebar, Page), and the text of the content with its links (Prose).
- `src/ui/`, `src/components/ui/`, `src/index.css`: the design system. Tokens in `ui/tokens.css`. Tailwind makes utilities only from the two `ui` folders; a page uses its own CSS file and the tokens.
- `parts.html`, `src/parts/`: the page of `scripts/parts.mjs`, with made-up content. The site's build does not have it.
- `docker/`: nginx and the security headers. `vercel.json`: the build and the same headers on Vercel.
- `THIRD_PARTY/`: the licences of the work of others in this repository, and the files that came from it. The build puts them, the licence of the font and our two in `/licenses.txt`.

## Decisions

- **Hash addresses, no router package.** Any static server works with no rewrite rules, for forty lines of code. The cost: a server log never shows which page was opened.
- **Addresses are in English.** They will be saved with the progress, so they cannot change with the language of the site.
- **The CSP allows nothing but the site's own files**: no inline script or style, and no request from a script at all (`connect-src 'none'`). So "no call to an outside service" is enforced by the browser. The cost: no embedded video, and a library that injects styles will not work. nginx and the smoke test read the same file, `docker/security-headers.conf`; Vercel cannot, so `vercel.json` repeats it and a test compares them.
- **`localhost:7740` redirects to `127.0.0.1:7740`.** Browser storage is per origin, so the two names would each keep their own progress. The dev server has another port, so it never touches the real progress.
- **The progress never writes over what it cannot read.** A broken state is copied to `perceptron.progress.unreadable.<time>` before a new one takes its place; the state of a newer site is left alone. With the storage blocked or full, the site goes on in memory and says so on every page.
- **An import replaces the progress, it does not merge.** It is the way back to a backup, so a mark undone since then must come back as the file has it.
- **The last place is the step he marked last.** Opening or reading a page does not move it, and a mark taken back gives it to the mark before. So version 3 of the save has the place of each mark, in order. A save of version 1 or 2 has only the last place he opened: it counts if its stage has a mark, and if not, the furthest stage with one does. From there the roadmap offers the next thing not marked: a lesson, an essential item, the exercise or a question, in that stage and then in the ones after it. When all that is written is marked, it says so and links nowhere.
- **Done is done.** A stage is done when all it has today is marked. The progress keeps what the stage had then, so what is added later opens it again and is tagged "Novo" until he marks it. Undoing a mark of a done stage takes the finish back: what is added after that is not new. A new step needs a new id; a changed text under the same id is not new.
- **A save of version 1 did not say what was finished.** Every site that wrote one had a single thing to mark, the lesson `four-names`, so who had marked it had finished `map`.
- **A stage enters whole.** The content check refuses one with no lesson, no exercise, fewer than three questions, fewer than four items or none essential. While stages were being written, a flag let one through in parts; with the last two done, it is gone.
- **Extra content does not count.** The size, the count and the state of a stage are of what it takes to finish it, so new extra content opens no stage and has no tag.
- **A filter takes the place of the address, it does not add to the history.** The way back goes to the page before, not through each filter. A value the site does not know is no filter.
- **An item he marks stays in the filtered list until a filter changes.** With "to do" on, it would go from under his hand, and with it the way to undo a wrong mark.
- **One look for a button.** There is no variant that no page uses, so a control has one size, one corner and one set of states: `--control`, `--control-x`, `--card-x` and `--card-y` in `ui/tokens.css`.
- **Dark only.** There is no light palette: no part of the site would switch to it.

## Dependencies

| Package | Why |
|---|---|
| `react`, `react-dom` | UI |
| `@fontsource/ibm-plex-mono` | the font for code, served by the site: no font CDN (OFL-1.1) |
| `class-variance-authority`, `clsx`, `tailwind-merge` | variants and class merging in the components |
| dev: `vite`, `@vitejs/plugin-react`, `typescript` | build and types. TypeScript stays on 6.0: typescript-eslint supports nothing newer yet |
| dev: `tailwindcss`, `@tailwindcss/vite` | utilities for the components |
| dev: `vitest`, `happy-dom` | unit tests, with a DOM for the components |
| dev: `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks` | lint |
| dev: `@types/*` | types |

Playwright is not one of them: it is large and only the gate uses it, so the gate takes the path of an existing install.
