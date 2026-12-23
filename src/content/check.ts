// The content check: every mistake found in the content, each with its place. content.test.ts runs it in the gate; the
// site itself does not load it.
import { ACCESS, DRAWINGS, ITEM_TYPES, LANGUAGES, LEVELS } from "./types";
import type { Block, Content, ContentItem, Exercise, Lesson, OutsideLink, Question, Stage, Term } from "./types";

/** The most a stage may have. Fewer and better. */
const MOST = { essential: 4, items: 8, questions: 5 };
/** The least a stage has when it says it is complete. */
const LEAST = { lessons: 1, essential: 1, items: 4, questions: 3 };

type Check = (value: unknown, path: string) => string[];
/** A check for every field of T: a field added to the type and not here does not compile. */
type Fields<T> = { [K in keyof T]-?: Check };

const LINK = /\[([^[\]]*)\]\(([^()]*)\)/g;

const rule = (ok: (v: unknown) => boolean, problem: string): Check => (v, path) =>
  v === undefined ? [`${path}: missing`] : ok(v) ? [] : [`${path}: ${problem}`];

const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

const words = (links: boolean): Check => (v, path) => {
  if (v === undefined) return [`${path}: missing`];
  if (!filled(v)) return [`${path}: empty, or not text`];
  if (/https?:\/\/|\bwww\./i.test(v)) return [`${path}: an outside link in the text; make it an item or a source, with the date it was checked`];
  if (!links) return v.includes("](") ? [`${path}: takes no link`] : [];
  const good = [...v.matchAll(LINK)].filter((m) => filled(m[1])).length;
  return good === v.split("](").length - 1 ? [] : [`${path}: a link that is not [words](kind:id)`];
};
const line = words(false);
const prose = words(true);

const id = rule((v) => typeof v === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "not an id (lower case, digits and hyphens)");
const minutes = rule((v) => Number.isInteger(v) && Number(v) > 0, "not a whole number of minutes");
const flag = rule((v) => typeof v === "boolean", "not true or false");
const point = rule((v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite), "not a point (two numbers)");
const amount = rule((v) => Number.isFinite(v) && Number(v) >= 0, "not an amount (zero or more)");
const full = rule((v) => Number.isFinite(v) && Number(v) > 0, "not more than zero");
const number = rule(Number.isFinite, "not a number");
const oneOf = (values: readonly string[]) => rule((v) => values.includes(v as string), `not one of ${values.join(", ")}`);
const url = rule((v) => typeof v === "string" && /^https?:\/\/[^\s/]\S*$/.test(v) && URL.canParse(v), "not a web address");

const date: Check = (v, path) => {
  if (v === undefined || v === null || v === "") return [`${path}: missing, the link has no date it was checked`];
  const day = new Date(`${String(v)}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== v) return [`${path}: not a day (YYYY-MM-DD)`];
  return day.getTime() > Date.now() ? [`${path}: in the future`] : [];
};

const orNull = (check: Check): Check => (v, path) => (v === null ? [] : check(v, path));

const list = (check: Check, least = 0): Check => (v, path) => {
  if (v === undefined) return [`${path}: missing`];
  if (!Array.isArray(v)) return [`${path}: not a list`];
  if (v.length < least) return [`${path}: ${v.length} in the list, at least ${least}`];
  return v.flatMap((one: unknown, i) => check(one, `${path}[${i}]`));
};

const shape = <T>(fields: Fields<T>): Check => (v, path) => {
  if (v === undefined) return [`${path}: missing`];
  if (typeof v !== "object" || v === null) return [`${path}: not an object`];
  return Object.entries<Check>(fields).flatMap(([key, check]) => check((v as Record<string, unknown>)[key], path ? `${path}.${key}` : key));
};

/** What is wrong between a value and the words for it: the reader sees one drawn and the other written. */
function drawn(value: number, most: number, text: string, path: string): string[] {
  if (Math.abs(value) > most) return [`${path}.value: ${value} is over the most, ${most}`];
  const said = value.toLocaleString("pt-BR", { maximumFractionDigits: 20 }).replace("-", "−");
  const whole = [...text.matchAll(/−?\d+(?:[.,]\d+)*/g)].some(([one]) => one === said);
  return whole ? [] : [`${path}.text: "${text}" does not say ${said}`];
}

/** Whether the words say `one` by itself: the 2 of "12" does not count. */
function says(words: string, one: string): boolean {
  const inside = (c: string | undefined) => c !== undefined && /[\p{L}\d]/u.test(c);
  for (let i = words.indexOf(one); i >= 0; i = words.indexOf(one, i + 1)) {
    const before = words[i - 1];
    if (!inside(before) && before !== "−" && !inside(words[i + one.length])) return true;
  }
  return false;
}

type BlockOf<K extends Block["kind"]> = Omit<Extract<Block, { kind: K }>, "kind">;
const blocks: { [K in Block["kind"]]: Check } = {
  text: shape<BlockOf<"text">>({ text: prose }),
  list: shape<BlockOf<"list">>({ items: list(prose, 1) }),
  table: (v, path) => {
    const found = shape<BlockOf<"table">>({ head: list(line, 1), rows: list(list(prose), 1) })(v, path);
    if (found.length > 0) return found;
    const { head, rows } = v as BlockOf<"table">;
    return rows.flatMap((r, i) => (r.length === head.length ? [] : [`${path}.rows[${i}]: ${r.length} cells under ${head.length} headings`]));
  },
  diagram: shape<BlockOf<"diagram">>({ caption: line, steps: list(shape<BlockOf<"diagram">["steps"][number]>({ title: line, text: prose }), 2) }),
  plot: (v, path) => {
    const found = shape<BlockOf<"plot">>({
      caption: line, description: line, x: line, y: line, sameScale: flag,
      lines: list(shape<BlockOf<"plot">["lines"][number]>({ label: line, points: list(point, 2) })),
      arrows: list(shape<BlockOf<"plot">["arrows"][number]>({ label: line, from: point, to: point })),
      points: list(shape<BlockOf<"plot">["points"][number]>({ label: line, at: point, expected: orNull(number) })),
    })(v, path);
    if (found.length > 0) return found;
    const { lines, arrows, points } = v as BlockOf<"plot">;
    return lines.length + arrows.length + points.length > 0 ? [] : [`${path}: a plot with nothing drawn`];
  },
  bars: (v, path) => {
    type Group = BlockOf<"bars">["groups"][number];
    const found = shape<BlockOf<"bars">>({
      caption: line,
      groups: list(shape<Group>({ title: line, most: full, bars: list(shape<Group["bars"][number]>({ label: line, value: amount, text: line }), 2) }), 1),
    })(v, path);
    if (found.length > 0) return found;
    return (v as BlockOf<"bars">).groups.flatMap((g, i) => g.bars.flatMap((b, j) => drawn(b.value, g.most, b.text, `${path}.groups[${i}].bars[${j}]`)));
  },
  grid: (v, path) => {
    type Row = BlockOf<"grid">["rows"][number];
    const found = shape<BlockOf<"grid">>({
      caption: line, corner: line, most: full, columns: list(line, 2),
      rows: list(shape<Row>({ label: line, cells: list(shape<Row["cells"][number]>({ value: orNull(number), text: line })) }), 1),
    })(v, path);
    if (found.length > 0) return found;
    const { columns, rows, most } = v as BlockOf<"grid">;
    return rows.flatMap((r, i) => r.cells.length === columns.length
      ? r.cells.flatMap((c, j) => (c.value === null ? [] : drawn(c.value, most, c.text, `${path}.rows[${i}].cells[${j}]`)))
      : [`${path}.rows[${i}]: ${r.cells.length} cells under ${columns.length} columns`]);
  },
  network: (v, path) => {
    const found = shape<BlockOf<"network">>({
      caption: line, description: line,
      layers: list(list(shape<BlockOf<"network">["layers"][number][number]>({ label: line, value: line }), 1), 2),
      links: list(shape<BlockOf<"network">["links"][number]>({ from: line, to: line, label: line }), 1),
    })(v, path);
    if (found.length > 0) return found;
    const { description, layers, links } = v as BlockOf<"network">;
    const nodes = layers.flat();
    const labels = nodes.map((n) => n.label);
    const said = new Set([...nodes.flatMap((n) => [n.label, n.value]), ...links.map((l) => l.label)]);
    return [
      ...labels.filter((l, i) => labels.indexOf(l) !== i).map((l) => `${path}.layers: "${l}" is there twice`),
      ...links.flatMap((l, i) => (["from", "to"] as const).filter((end) => !labels.includes(l[end])).map((end) => `${path}.links[${i}].${end}: no circle "${l[end]}"`)),
      ...[...said].filter((one) => !says(description, one)).map((one) => `${path}.description: does not say "${one}"`),
    ];
  },
};
const block: Check = (v, path) => {
  const kind = (v as { kind?: unknown } | null | undefined)?.kind;
  return typeof kind === "string" && Object.hasOwn(blocks, kind)
    ? blocks[kind as Block["kind"]](v, path)
    : oneOf(Object.keys(blocks))(kind, `${path}.kind`);
};

const outside: Fields<OutsideLink> = { title: line, author: line, url, checkedOn: date };
const lesson = shape<Lesson>({
  id, title: line, minutes,
  body: list(block, 1),
  standing: shape<Lesson["standing"]>({ known: prose, simplified: prose, debated: prose }),
  sources: list(shape<OutsideLink>(outside)),
});
const item = shape<ContentItem>({
  ...outside, id, minutes, why: prose, essential: flag,
  type: oneOf(ITEM_TYPES), language: oneOf(LANGUAGES), level: oneOf(LEVELS), access: oneOf(ACCESS),
});
const exercise = shape<Exercise>({ id, title: line, minutes, task: list(block, 1), doneWhen: prose });
const question = shape<Question>({ id, question: prose, answer: prose });
const stage = shape<Stage>({
  id, title: line, question: line,
  number: rule(Number.isInteger, "not a whole number"),
  why: orNull(prose),
  lessons: list(lesson), items: list(item), exercise: orNull(exercise), questions: list(question),
  complete: flag,
});
const content = shape<Content>({ stages: list(stage), glossary: list(shape<Term>({ id, term: line, definition: prose })) });

/** Every text in `v`, with its place. All of them, so no field that takes a link can be forgotten. */
function texts(v: unknown, path = ""): [path: string, text: string][] {
  if (typeof v === "string") return [[path, v]];
  if (Array.isArray(v)) return v.flatMap((one: unknown, i) => texts(one, `${path}[${i}]`));
  if (typeof v !== "object" || v === null) return [];
  return Object.entries(v).flatMap(([key, one]) => texts(one, path ? `${path}.${key}` : key));
}

/** What is wrong with the content; empty when nothing is. */
export function problems(site: Content): string[] {
  // The rest reads the fields, so it waits until they are all there.
  const found = content(site, "");
  if (found.length > 0) return found;

  const { stages, glossary } = site;
  const ids = {
    stage: stages.map((s) => s.id),
    lesson: stages.flatMap((s) => s.lessons.map((l) => l.id)),
    item: stages.flatMap((s) => s.items.map((i) => i.id)),
    exercise: stages.flatMap((s) => (s.exercise ? [s.exercise.id] : [])),
    question: stages.flatMap((s) => s.questions.map((q) => q.id)),
    glossary: glossary.map((t) => t.id),
  };
  for (const [kind, all] of Object.entries(ids)) {
    for (const one of new Set(all.filter((x, i) => all.indexOf(x) !== i))) found.push(`${kind} "${one}": repeated id`);
  }

  for (const s of stages) {
    for (const l of s.lessons) {
      if (!l.body.some((b) => (DRAWINGS as readonly string[]).includes(b.kind))) found.push(`lesson "${l.id}": no drawing (${DRAWINGS.join(", ")})`);
    }
  }

  const targets = new Set((["glossary", "stage", "lesson"] as const).flatMap((kind) => ids[kind].map((one) => `${kind}:${one}`)));
  for (const [path, text] of texts(site)) {
    for (const [, , to = ""] of text.matchAll(LINK)) if (!targets.has(to)) found.push(`${path}: broken link to "${to}"`);
  }

  stages.forEach((s, i) => {
    const say = (problem: string) => found.push(`stage "${s.id}": ${problem}`);
    const most = (n: number, max: number, what: string) => { if (n > max) say(`${n} ${what}, at most ${max}`); };
    if (s.number !== i) say(`number ${s.number} in place ${i}`);
    if (s.why === null && s.lessons.length > 0) say("has lessons and does not say why it matters");
    const essential = s.items.filter((x) => x.essential).length;
    most(essential, MOST.essential, "essential items");
    most(s.items.length, MOST.items, "items");
    most(s.questions.length, MOST.questions, "questions");
    if (!s.complete) return;
    const least = (n: number, min: number, what: string) => { if (n < min) say(`says it is complete with ${n} ${what}, at least ${min}`); };
    least(s.lessons.length, LEAST.lessons, "lessons");
    least(essential, LEAST.essential, "essential items");
    least(s.items.length, LEAST.items, "items");
    least(s.questions.length, LEAST.questions, "questions");
    if (!s.exercise) say("says it is complete with no exercise");
  });
  return found;
}
