# Perceptron: product spec

A public site where its owner, and anyone who finds it, learns artificial intelligence in depth: how a model is built, how it learns, how it answers and writes code, how tokens, memory and agents work, and how to use a model well every day. It is written for one reader, a senior backend engineer who is new to AI theory: "he" below is that reader, and every visitor gets the same site.

Built end to end by Ultron (board, sessions, gate, review), as its first real project.

## What he sees

1. **Roadmap (home).** The fifteen stages, 0 to 14, in order, each with its goal in one line, its size, its progress and its state (not started, in progress, done). A "continue where you stopped" card on top: it goes by what he marked, never by what he opened or read (decided 2026-12-23). With no step marked it is the start, the first step of stage 0. After that it is the stage where he last marked a step: the first step not marked after that one, then what he left behind in that stage, then the next stage.
2. **Stage page.** In this order:
   - *Why it matters*: two or three sentences, tied to backend work he knows.
   - *Lessons*: short texts, one idea each, plain words, straight to the point, with its idea in a drawing. A small table when it explains better than text.
   - *Curated content*: classes, videos, articles and papers. Each has title, author or institution, type, language, level, length, link, one line on why it is worth the time, and whether it is essential or extra.
   - *Hands-on*: one small exercise with a clear end.
   - *Check yourself*: three to five questions with the answer hidden until asked.
   On a wide screen, an index at the right of the stage shows the lessons with their marks and the other parts, says which one he is reading, and goes to each (decided 2026-12-22). A stage in preparation has none.
3. **Library.** Every curated item in one list, filtered by stage, type, language, level and done or not.
4. **Glossary.** The terms, one sentence each, linked from the lessons.

The library and the glossary show a long list in pages, 25 entries at first, with 10, 25, 50 or 100 to choose (decided 2026-12-22). A list of ten or fewer has no pages.

## Progress

- He marks a lesson, a content item, the exercise and each question as done, and can undo it. A stage is done when all it has today is marked: its lessons, essential content, exercise and questions. When something is added to a stage he had finished, it is in progress again with the real count, and the tag "Novo" is on the stage and on each new thing until he marks it (decided 2026-12-22). A stage he never finished has no tag. A stage with nothing to mark yet shows only that it is in preparation.
- The last place is the step he marked last, and only a mark moves it: opening a stage, reading it or going back does not (decided 2026-12-23). When he takes that mark back, the last place is the mark before it, and with none left, the start. Extra content is no step. A place saved before this rule counts only if its stage has a mark.
- The site keeps one free-text note per stage.
- Saved in the browser (localStorage) with a version number, behind one module, so a backend can replace it later. It stays in each browser: no server receives it, and each browser and address has its own. Export and import of a JSON file is the backup, and the way to move it to another browser. A file that is broken or from a newer version changes nothing and says why.

## Stages

| # | Stage | The question it answers |
|---|---|---|
| 0 | The map | What are AI, machine learning, deep learning and an LLM, and what happens between my message and the answer? |
| 1 | The maths you need | What are vectors, matrices, derivatives and probability for, here? |
| 2 | How a machine learns | What are data, loss, gradient descent, generalisation and overfitting? |
| 3 | Neural networks | What is a neuron, a layer, backpropagation, and why depth works? |
| 4 | Text becomes numbers | What are tokens and embeddings, and why do tokens cost what they cost? |
| 5 | Transformers | What is attention, and what is inside a GPT? |
| 6 | Training a large model | Where do the data, the compute and the skills of a model come from? |
| 7 | From autocomplete to assistant | What do fine-tuning, RLHF, constitutional AI and reasoning training change? |
| 8 | How it answers you | What are sampling, the context window, the KV cache and hallucination? |
| 9 | Memory and knowledge | What does a model remember, and what do RAG and vector search add? |
| 10 | Using it well every day | How to ask, what context to give, which model to choose, and how to measure quality, cost and time? |
| 11 | Agents and code | How do tool use, MCP, agent loops and coding agents work? |
| 12 | Trust | How do we evaluate, secure and look inside a model? |
| 13 | Build it | A small GPT from scratch, a RAG and an agent with evals. |
| 14 | Build a brain for your AI | How to build a brain, on your machine or a server, that remembers what was said, keeps the tasks on a board and puts agents to work alone, safely? |

## Content rules

- Site text in Brazilian Portuguese with correct accents; linked content may be in English. English version of the site: later, so no text is hard-coded in a component.
- Sources: large universities (Harvard CS50, Stanford, MIT and others), papers by their authors, engineering and research posts of companies that build models (Anthropic and others), and recognised engineers and scientists. No content farms, no paid course without a free part, no pirated copy.
- **Every link is opened before it enters**, and its title, author and access (free or not) are checked against the page. A link that could not be opened stays out. The date of the check is stored with it.
- Lessons say what is known, what is simplified and what is still debated. A number or a claim about a model has its source.
- **Every lesson shows its idea in a drawing** (decided 2026-12-23), and the content check refuses one that does not. A table is no drawing. The kinds are:
  - `diagram`: steps in a row, each leading to the next.
  - `plot`: two axes with arrows, lines or points, and how far each point is from what a model gives.
  - `bars`: amounts side by side from zero, such as probabilities, prices and the parts of a total.
  - `grid`: weights as shades with the number in each cell, such as attention, the mask and an embedding.
  - `network`: circles joined by arrows with their weight, such as a neuron, a layer and the way back.
- A drawing uses the numbers or words the lesson already has, and the text says what to look at. The site draws it from the data, with no image file. It reads on a phone 390 wide and in black and white, a screen reader gets the same in text, and it holds the contrast of the look. A new kind enters only when several lessons need it.
- Four to eight items per stage, at most four essential. Fewer and better.

## Look

The clean, dense, professional look of the harnaissance web design (MIT), already ported to Ultron's web front-end (`src/ui`, tokens, sidebar). Its licence and the files that came from it are in `THIRD_PARTY/harnaissance/`, the only place with the credit. Works on a phone. Accessible: keyboard, contrast, focus, reduced motion.

Every detail follows one pattern (decided 2026-12-22). Buttons, cards, fields, pills and menu items come from the shared parts in `src/ui`, with the same rounded corners, heights, spacing and hover, focus and disabled states on every page. A screen never styles its own button or picks its own corner: a missing part is added to `src/ui` first. `src/ui/consistency.test.ts` holds the part a machine can check.

## Technical limits

- Vite, React, TypeScript, Tailwind. Static files, no backend, no account, no analytics, no secret, no call to an outside service at run time.
- Content is typed data in the repository, checked by the build: a missing field, a repeated id or a broken internal link fails it.
- Few dependencies, each with a reason.
- `scripts/check.sh` is the gate: types, lint, unit tests, content check, build and a browser smoke test. `docker compose up` serves the site on 127.0.0.1.
- Free to reuse with credit (decided 2026-12-22): the code under MIT (`LICENSE`), the lessons and texts under CC BY 4.0 (`LICENSE-CONTENT.md`).
- The repository and the site are public since 2026-12-22. Vercel builds the static site from each push, with the same security headers as nginx. Only the owner pushes.

## Never committed

The repository is on the internet with its whole history, so what is pushed is public for good: deleting it later does not take it back. `scripts/public.test.ts` finds home folders, e-mail addresses and common keys; the writer and the reviewer look for the rest.

- A secret: a password, a token, a private key, an `.env` file.
- Personal data of anyone: an e-mail address, a phone number, a private conversation. The author's name and GitHub address are the exception.
- A path on someone's machine, or anything private from another project.
- An exported progress file, or notes from one. Tests use invented data.
- Text, images or code of others without the right to share them. What is reused comes with its licence and credit.

## Out of scope for now

Accounts, sync between devices, an AI chat inside the site, English version.

## First version is ready when

The roadmap, every stage page, the library and the progress work on his Mac and on a phone width; stages 0 to 4 have full content with checked links, and stages 5 to 14 show their goal and curated content.
