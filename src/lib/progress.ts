// The saved progress: what is done, the last place and the notes. Only this file knows where and how it is saved, so a
// backend can replace the browser's storage later.
import { useSyncExternalStore } from "react";
import type { Id, Prose, Stage } from "@/content";

/** Goes up when the shape of State changes; `parse` then turns the older shape into the new one. */
const VERSION = 1;
export const KEY = "perceptron.progress";

export type Kind = "lesson" | "item" | "exercise" | "question";

export interface State {
  readonly version: typeof VERSION;
  /** The ids of what is done. An id the content no longer has stays: it may come back. */
  readonly done: { readonly [K in Kind]: readonly Id[] };
  /** The address of the last place, as `href` in router.ts writes it. */
  readonly last: string | null;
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

const EMPTY: State = { version: VERSION, done: { lesson: [], item: [], exercise: [], question: [] }, last: null, notes: {} };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is Id => typeof v === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
const isIds = (v: unknown): v is Id[] => Array.isArray(v) && v.every(isId);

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
  const { version, done, last, notes } = v;
  if (version !== VERSION || !isObject(done) || !isObject(notes)) return "broken";
  const { lesson, item, exercise, question } = done;
  if (!isIds(lesson) || !isIds(item) || !isIds(exercise) || !isIds(question)) return "broken";
  // It becomes a link, so nothing but an address of this site gets in.
  if (last !== null && !(typeof last === "string" && last.startsWith("#/"))) return "broken";
  if (!Object.entries(notes).every(([id, note]) => isId(id) && typeof note === "string")) return "broken";
  return { version, done: { lesson, item, exercise, question }, last, notes: notes as State["notes"] };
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
  let snapshot: { state: State; problem: Problem | null };
  const listeners = new Set<() => void>();

  const current = () => [...unsaved.values()].reduce((s, change) => change(s), base);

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
    unsaved.set(what, how);
    const found = read();
    problem = write(current(), found);
    publish();
  }

  function refresh() {
    const found = read();
    problem = unsaved.size > 0 ? write(current(), found) : found.problem;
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

    /** Marks as done, or undoes it. */
    setDone(kind: Kind, id: Id, done: boolean) {
      change(`${kind}:${id}`, (s) => {
        if (s.done[kind].includes(id) === done) return s;
        return { ...s, done: { ...s.done, [kind]: done ? [...s.done[kind], id] : s.done[kind].filter((x) => x !== id) } };
      });
    },
    /** An empty note is no note. */
    setNote(stage: Id, note: string) {
      change(`note:${stage}`, (s) => {
        const { [stage]: _old, ...others } = s.notes;
        return { ...s, notes: note === "" ? others : { ...s.notes, [stage]: note } };
      });
    },
    setLast(address: string) {
      change("last", (s) => ({ ...s, last: address }));
    },

    /** The text of a backup file. */
    exportText: () => JSON.stringify(snapshot.state, null, 2),
    /** Puts a backup in place of all the progress. Returns why not when it cannot, and then nothing changed. */
    importText(text: string): Refusal | null {
      const next = parse(text);
      if (typeof next === "string") return next;
      const refused = write(next, read());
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

export const isDone = ({ kind, id }: Step, { done }: State) => done[kind].includes(id);

export interface StageProgress {
  done: number;
  /** The steps written so far. */
  total: number;
  /** What a full bar stands for: more than `total` while the stage is not complete, so its bar is never full. */
  full: number;
  /** `preparing`: there is nothing to mark yet, so there is no progress to show. */
  state: "preparing" | "not_started" | "in_progress" | "done";
}

/** A stage is done when its content is complete and every step of it is marked. */
export function stageProgress(stage: Stage, state: State): StageProgress {
  const steps = stageSteps(stage);
  const total = steps.length;
  const done = steps.filter((s) => isDone(s, state)).length;
  const full = stage.complete ? total : total + 1;
  return { done, total, full, state: total === 0 ? "preparing" : done === 0 ? "not_started" : done < full ? "in_progress" : "done" };
}
