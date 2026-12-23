// The saved progress: what is done, what each finished stage had, the places he marked and the notes. Only this file knows where and how it is saved, so a
// backend can replace the browser's storage later.
import { useSyncExternalStore } from "react";
import type { Id, Prose, Stage } from "@/content";
import { href } from "./router";

/** Goes up when the shape of State changes; `parse` then turns the older shape into the new one. */
const VERSION = 3;
export const KEY = "perceptron.progress";

export type Kind = "lesson" | "item" | "exercise" | "question";

/** Ids of things to mark, by kind: the same id in two kinds is two things. */
export type Marks = { readonly [K in Kind]: readonly Id[] };

export interface State {
  readonly version: typeof VERSION;
  /** What is done. An id the content no longer has stays: it may come back. */
  readonly done: Marks;
  /** What each stage had when he finished it, by the stage's id. What the stage has and this has not is new. */
  readonly finished: { readonly [stage: Id]: Marks };
  /**
   * The address of each step he marked, as `href` in router.ts writes it, the latest at the end. A mark taken back is not
   * here. Versions 1 and 2 did not keep it: their marks are only in `done`, and their last place, which moved when he only
   * opened a stage, is the first one here.
   */
  readonly places: readonly string[];
  /** One note per stage, by the stage's id. */
  readonly notes: { readonly [stage: Id]: string };
}

/**
 * Why what he sees may not be what is saved.
 * - blocked: the browser gives the site no storage.
 * - full: there is no room.
 * - unreadable: what was saved is broken. It is kept aside, and the progress goes on without it.
 * - outdated: a newer version of the site saved it. It is left as it is.
 */
export type Problem = "blocked" | "full" | "unreadable" | "outdated";
/** Why a file was not imported: what is wrong with the file, or why it could not be saved. */
export type Refusal = "broken" | "newer" | Exclude<Problem, "unreadable">;

const NONE: Marks = { lesson: [], item: [], exercise: [], question: [] };
const EMPTY: State = { version: VERSION, done: NONE, finished: {}, places: [], notes: {} };

/**
 * Version 1 did not say what was finished, but every site that saved it had one thing to mark: this lesson, in this
 * stage. Who had marked it had finished that stage, however much it has today.
 */
const VERSION_1 = { stage: "map", lesson: "four-names" };
const finishedInVersion1 = (done: Marks): State["finished"] =>
  done.lesson.includes(VERSION_1.lesson) ? { [VERSION_1.stage]: { ...NONE, lesson: [VERSION_1.lesson] } } : {};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is Id => typeof v === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
const isIds = (v: unknown): v is Id[] => Array.isArray(v) && v.every(isId);

function parseMarks(v: unknown): Marks | null {
  if (!isObject(v)) return null;
  const { lesson, item, exercise, question } = v;
  return isIds(lesson) && isIds(item) && isIds(exercise) && isIds(question) ? { lesson, item, exercise, question } : null;
}

function parseFinished(v: unknown): State["finished"] | null {
  if (!isObject(v)) return null;
  const finished: Record<Id, Marks> = {};
  for (const [stage, had] of Object.entries(v)) {
    const marks = parseMarks(had);
    if (!isId(stage) || !marks) return null;
    finished[stage] = marks;
  }
  return finished;
}

/** They become links, so nothing but an address of this site gets in. */
function parsePlaces({ version, last, places }: Record<string, unknown>): State["places"] | null {
  const found = version === VERSION ? places : last === null ? [] : [last];
  return Array.isArray(found) && found.every((v): v is string => typeof v === "string" && v.startsWith("#/")) ? found : null;
}

/** The state in a text, or what is wrong with it. All or nothing: half a backup is not a backup. */
function parse(text: string): State | "broken" | "newer" {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return "broken";
  }
  if (!isObject(v)) return "broken";
  if (Number.isInteger(v.version) && Number(v.version) > VERSION) return "newer";
  const { version, notes } = v;
  if ((version !== 1 && version !== 2 && version !== VERSION) || !isObject(notes)) return "broken";
  const done = parseMarks(v.done);
  if (!done) return "broken";
  const finished = version === 1 ? finishedInVersion1(done) : parseFinished(v.finished);
  if (!finished) return "broken";
  const places = parsePlaces(v);
  if (!places) return "broken";
  if (!Object.entries(notes).every(([id, note]) => isId(id) && typeof note === "string")) return "broken";
  return { version: VERSION, done, finished, places, notes: notes as State["notes"] };
}

type Change = (s: State) => State;

/** `storage` is called each time: only reading `window.localStorage` already throws where it is blocked. */
export function createProgress(storage: () => Storage) {
  /** The last saved state that could be read. */
  let base = EMPTY;
  /** What could not be saved yet, by what it changes. It goes on top of `base`, and is tried again with the next change. */
  const unsaved = new Map<string, Change>();
  let problem: Problem | null = null;
  /** The broken text already kept aside. He is told until the page is loaded again. */
  let aside: string | null = null;
  /** The site's stages, to know when one is finished and where a step is. */
  let stages: readonly Stage[] = [];
  let snapshot: { state: State; problem: Problem | null };
  const listeners = new Set<() => void>();

  const current = () => settle([...unsaved.values()].reduce((s, change) => change(s), base), stages);

  function publish() {
    snapshot = { state: current(), problem: problem ?? (aside === null ? null : "unreadable") };
    for (const listener of listeners) listener();
  }

  /** Reads what is saved into `base`. On a problem, `base` stays: it is the best that is known. */
  function read(): { raw: string | null; problem: Problem | null } {
    let raw: string | null;
    try {
      raw = storage().getItem(KEY);
    } catch {
      return { raw: null, problem: "blocked" };
    }
    const found = raw === null ? EMPTY : parse(raw);
    if (found === "broken") return { raw, problem: "unreadable" };
    if (found === "newer") return { raw, problem: "outdated" };
    base = found;
    return { raw, problem: null };
  }

  /** Saves `next` over what `read` found; on a problem, nothing is saved. */
  function write(next: State, found: ReturnType<typeof read>): Exclude<Problem, "unreadable"> | null {
    if (found.problem === "blocked" || found.problem === "outdated") return found.problem;
    const text = JSON.stringify(next);
    try {
      if (found.problem === "unreadable" && found.raw !== null && found.raw !== aside) {
        storage().setItem(`${KEY}.unreadable.${Date.now()}`, found.raw);
        aside = found.raw;
      }
      if (text !== found.raw) storage().setItem(KEY, text);
    } catch (e) {
      return e instanceof Error && e.name === "QuotaExceededError" ? "full" : "blocked";
    }
    base = next;
    unsaved.clear();
    return null;
  }

  // Reads again before it writes: another tab may have saved since.
  function change(what: string, how: Change) {
    // Out first, so that it goes to the end: the order of the marks counts.
    unsaved.delete(what);
    unsaved.set(what, how);
    const found = read();
    problem = write(current(), found);
    publish();
  }

  function refresh() {
    const found = read();
    const next = current();
    // A stage may be finished with no mark made now: what was left to mark is no longer in the content.
    const settled = found.problem === null && next !== base;
    problem = unsaved.size > 0 || settled ? write(next, found) : found.problem;
    publish();
  }

  refresh();

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    /** The state he sees, with what could not be saved, and what is wrong with the saving. */
    get: () => snapshot,
    /** Reads again, after another tab saved. */
    refresh,
    /** The stages the site has. From here on, what each one had when he finished it is kept. */
    follow(all: readonly Stage[]) {
      stages = all;
      refresh();
    },

    /** Marks as done, or undoes it. */
    setDone(kind: Kind, id: Id, done: boolean) {
      change(`${kind}:${id}`, (s) => {
        if (s.done[kind].includes(id) === done) return s;
        const marks = { ...s.done, [kind]: done ? [...s.done[kind], id] : s.done[kind].filter((x) => x !== id) };
        // Extra content is no step, so it has no place.
        const stage = stages.find((one) => stageSteps(one).some((step) => step.kind === kind && step.id === id));
        if (!stage) return { ...s, done: marks };
        const place = href.step(stage.id, { kind, id });
        const others = s.places.filter((p) => p !== place);
        return { ...s, done: marks, places: done ? [...others, place] : others };
      });
    },
    /** An empty note is no note. */
    setNote(stage: Id, note: string) {
      change(`note:${stage}`, (s) => {
        const { [stage]: _old, ...others } = s.notes;
        return { ...s, notes: note === "" ? others : { ...s.notes, [stage]: note } };
      });
    },

    /** The text of a backup file. */
    exportText: () => JSON.stringify(snapshot.state, null, 2),
    /** Puts a backup in place of all the progress. Returns why not when it cannot, and then nothing changed. */
    importText(text: string): Refusal | null {
      const next = parse(text);
      if (typeof next === "string") return next;
      const refused = write(settle(next, stages), read());
      if (refused === null) problem = aside = null;
      publish();
      return refused;
    },
  };
}

export const progress = createProgress(() => window.localStorage);

if (typeof window !== "undefined") {
  // The browser sends it to the other tabs only. A null key: everything was cleared.
  window.addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) progress.refresh(); });
}

export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.get);

/** One thing he marks on the way to finish a stage. */
export interface Step {
  kind: Kind;
  id: Id;
  title: Prose;
}

/** What it takes to finish a stage, in the order of its page. Extra content is not in it. */
export function stageSteps(stage: Stage): Step[] {
  return [
    ...stage.lessons.map(({ id, title }): Step => ({ kind: "lesson", id, title })),
    ...stage.items.filter((i) => i.essential).map(({ id, title }): Step => ({ kind: "item", id, title })),
    ...(stage.exercise ? [stage.exercise] : []).map(({ id, title }): Step => ({ kind: "exercise", id, title })),
    ...stage.questions.map(({ id, question }): Step => ({ kind: "question", id, title: question })),
  ];
}

export const isDone = ({ kind, id }: Pick<Step, "kind" | "id">, { done }: State) => done[kind].includes(id);

/** Added to a stage after he finished it, and not marked yet. In a stage he never finished, nothing is new. */
export function isNew(step: Pick<Step, "kind" | "id">, stage: Stage, state: State): boolean {
  const had = state.finished[stage.id];
  return had !== undefined && !had[step.kind].includes(step.id) && !isDone(step, state);
}

/**
 * The state with what each stage had when he finished it. Finishing it again adds what came since. Undoing a mark takes
 * the finish back, unless something new is what keeps the stage open. The same object when nothing changes.
 */
function settle(state: State, stages: readonly Stage[]): State {
  let { finished } = state;
  for (const stage of stages) {
    const steps = stageSteps(stage);
    if (steps.length === 0) continue;
    const had = finished[stage.id];
    if (steps.every((s) => isDone(s, state))) {
      // Only ever adds: a tab with an older site has fewer steps, and the two must not undo each other.
      const missing = steps.filter((s) => !had?.[s.kind].includes(s.id));
      if (missing.length === 0) continue;
      const add = (kind: Kind) => [...(had?.[kind] ?? []), ...missing.filter((s) => s.kind === kind).map((s) => s.id)];
      finished = { ...finished, [stage.id]: { lesson: add("lesson"), item: add("item"), exercise: add("exercise"), question: add("question") } };
    } else if (had && !steps.some((s) => isNew(s, stage, state))) {
      const { [stage.id]: _undone, ...others } = finished;
      finished = others;
    }
  }
  return finished === state.finished ? state : { ...state, finished };
}

export interface StageProgress {
  done: number;
  /** The steps the stage has today. */
  total: number;
  /** He had finished it, and something was added that he has not marked. */
  hasNew: boolean;
  /** `preparing`: there is nothing to mark yet, so there is no progress to show. */
  state: "preparing" | "not_started" | "in_progress" | "done";
}

/** A stage is done when every step it has today is marked. */
export function stageProgress(stage: Stage, state: State): StageProgress {
  const steps = stageSteps(stage);
  const total = steps.length;
  const done = steps.filter((s) => isDone(s, state)).length;
  const hasNew = steps.some((s) => isNew(s, stage, state));
  return { done, total, hasNew, state: total === 0 ? "preparing" : done === total ? "done" : done > 0 || hasNew ? "in_progress" : "not_started" };
}
