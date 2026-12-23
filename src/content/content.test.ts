import { describe, expect, it } from "vitest";
import { href, parseRoute } from "@/lib/router";
import { stage } from "@/test/stage";
import { glossary, stages, type Content, type ContentItem } from ".";
import { problems } from "./check";

const item = (id: string, essential = false): ContentItem => ({
  id, essential, title: "Aula", author: "MIT", url: "https://example.org/a", checkedOn: "2026-12-22", type: "class",
  language: "en", level: "beginner", minutes: 50, access: "free", why: "Mostra [tokens](glossary:token) em uso.",
});

const three = (id: string) => ["a", "b", "c"].map((n) => ({ id: `${id}-${n}`, question: "Por quê?", answer: "Por isso." }));

/** A small site with one of everything and no mistake. New on every call, so a test can break its own. */
const good = (): Content => ({
  stages: [
    stage({
      id: "map", number: 0, title: "O mapa", why: "Porque sim.",
      lessons: [{
        id: "one", title: "Uma", minutes: 3,
        body: [
          { kind: "text", text: "Veja [a outra etapa](stage:maths) e [esta lição](lesson:one)." },
          { kind: "list", items: ["Um [token](glossary:token)."] },
          { kind: "table", head: ["A", "B"], rows: [["1", "2"]] },
          { kind: "diagram", caption: "Fluxo", steps: [{ title: "A", text: "a" }, { title: "B", text: "b" }] },
          { kind: "plot", caption: "Desenho", description: "Uma reta e uma seta.", x: "x", y: "y", sameScale: true, lines: [{ label: "reta", points: [[0, 0], [1, 2]] }], arrows: [{ label: "a", from: [0, 0], to: [2, 1] }], points: [{ label: "p", at: [1, 1], expected: 2 }] },
          { kind: "bars", caption: "Barras", groups: [{ title: "Chance", most: 100, bars: [{ label: "sim", value: 90.5, text: "90,5%" }, { label: "não", value: 9.5, text: "9,5%" }] }] },
          { kind: "grid", caption: "Pesos", corner: "Quem", most: 1, columns: ["a", "b"], rows: [{ label: "a", cells: [{ value: -0.5, text: "−0,5" }, { value: null, text: "futuro" }] }] },
          { kind: "network", caption: "Rede", description: "A entrada, 2, vai para a saída com peso 3 e dá 6.", layers: [[{ label: "entrada", value: "2" }], [{ label: "saída", value: "6" }]], links: [{ from: "entrada", to: "saída", label: "3" }] },
        ],
        standing: { known: "Isto.", simplified: "Aquilo.", debated: "Nada." },
        sources: [{ title: "Paper", author: "Autora", url: "https://example.org/p", checkedOn: "2026-12-22" }],
      }],
      items: [item("class", true), item("b"), item("c"), item("d")],
      exercise: { id: "try", title: "Tente", minutes: 20, task: [{ kind: "text", text: "Faça." }], doneWhen: "Funcionou." },
      questions: three("map"),
    }),
    stage({
      id: "maths", number: 1, title: "A matemática", why: "Sim.",
      lessons: [{
        id: "two", title: "Duas", minutes: 3, sources: [],
        body: [{ kind: "diagram", caption: "Fluxo", steps: [{ title: "A", text: "a" }, { title: "B", text: "b" }] }],
        standing: { known: "Isto.", simplified: "Aquilo.", debated: "Nada." },
      }],
      items: [item("e", true), item("f"), item("g"), item("h")],
      exercise: { id: "sum", title: "Some", minutes: 20, task: [{ kind: "text", text: "Faça." }], doneWhen: "Funcionou." },
      questions: three("maths"),
    }),
  ],
  glossary: [{ id: "token", term: "Token", definition: "Um pedaço de texto." }],
});

const parent = /^(.*?)\.?([^.[\]]+|\[\d+\])$/;
/** What is at `path`, written as the check writes it: `stages[0].lessons[0].title`. */
const at = (site: unknown, path: string): unknown =>
  path.split(/[.[\]]+/).filter(Boolean).reduce((v, key) => (v as Record<string, unknown>)[key], site);

/** The problems of the good site with other values at some paths, also values the types refuse. Undefined takes the field out. */
function having(changes: Record<string, unknown>): string[] {
  const site = good();
  for (const [path, value] of Object.entries(changes)) {
    const [, owner = "", key = ""] = parent.exec(path) ?? [];
    const target = at(site, owner) as Record<string, unknown>;
    if (value === undefined) delete target[key];
    else target[key.replace(/[[\]]/g, "")] = structuredClone(value);
  }
  return problems(site);
}

/** The path of every field in `v`. */
function fields(v: unknown, path = ""): string[] {
  if (typeof v !== "object" || v === null) return [];
  if (Array.isArray(v)) return v.flatMap((one: unknown, i) => fields(one, `${path}[${i}]`));
  return Object.entries(v).flatMap(([key, one]) => {
    const here = path ? `${path}.${key}` : key;
    return [here, ...fields(one, here)];
  });
}

describe("the site's content", () => {
  it("has no mistake", () => {
    expect(problems({ stages, glossary })).toEqual([]);
  });

  it("has the fifteen stages, 0 to 14, each at an address the site opens, and a lesson in the first", () => {
    expect(stages).toHaveLength(15);
    expect(stages.map((s) => s.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
    for (const s of stages) expect(parseRoute(href.stage(s.id))).toEqual({ name: "stage", id: s.id });
    expect(stages[0]?.lessons.length).toBeGreaterThan(0);
  });
});

describe("the content check", () => {
  it("accepts a site with one of everything", () => {
    expect(problems(good())).toEqual([]);
  });

  it("fails on any field that is missing, and names it", () => {
    const all = fields(good());
    expect(all).toContain("stages[0].lessons[0].body[3].steps[1].text");
    for (const path of all) {
      const found = having({ [path]: undefined });
      expect(found).toHaveLength(1);
      expect(found[0]).toContain(`${path}: missing`);
    }
  });

  it("fails on a field with nothing in it or the wrong thing", () => {
    const body = "stages[0].lessons[0].body";
    const one = "stages[0].items[0]";
    expect(having({ "stages[0].title": " " })).toEqual(["stages[0].title: empty, or not text"]);
    expect(having({ "stages[0].id": "O Mapa" })).toEqual(["stages[0].id: not an id (lower case, digits and hyphens)"]);
    expect(having({ [body]: [] })).toEqual([`${body}: 0 in the list, at least 1`]);
    expect(having({ [`${body}[0]`]: { kind: "film" } })).toEqual([`${body}[0].kind: not one of text, list, table, diagram, plot, bars, grid, network`]);
    for (const bad of [[1], [1, "2"], [1, Number.NaN], "1,2"]) expect(having({ [`${body}[4].arrows[0].to`]: bad })).toEqual([`${body}[4].arrows[0].to: not a point (two numbers)`]);
    expect(having({ [`${body}[4].lines[0].points`]: [[0, 0]] })).toEqual([`${body}[4].lines[0].points: 1 in the list, at least 2`]);
    expect(having({ [`${body}[4].lines`]: [], [`${body}[4].arrows`]: [], [`${body}[4].points`]: [] })).toEqual([`${body}[4]: a plot with nothing drawn`]);
    expect(having({ [`${body}[2].rows`]: [["1"]] })).toEqual([`${body}[2].rows[0]: 1 cells under 2 headings`]);
    expect(having({ [`${one}.level`]: "easy" })).toEqual([`${one}.level: not one of beginner, intermediate, advanced`]);
    expect(having({ [`${one}.minutes`]: 0 })).toEqual([`${one}.minutes: not a whole number of minutes`]);
    expect(having({ [`${one}.essential`]: "yes" })).toEqual([`${one}.essential: not true or false`]);
    expect(having({ [`${one}.url`]: "example.org" })).toEqual([`${one}.url: not a web address`]);
    expect(having({ "stages[0].why": null })).toEqual(['stage "map": has lessons and does not say why it matters']);
    expect(having({ "stages[1].number": 2 })).toEqual(['stage "maths": number 2 in place 1']);
  });

  it("fails on a lesson with no drawing, and takes any kind of drawing for one", () => {
    const body = good().stages[0]?.lessons[0]?.body ?? [];
    const drawings = body.filter((b) => !["text", "list", "table"].includes(b.kind));
    expect(drawings.map((b) => b.kind)).toEqual(["diagram", "plot", "bars", "grid", "network"]);
    expect(having({ "stages[0].lessons[0].body": body.filter((b) => !drawings.includes(b)) })).toEqual(['lesson "one": no drawing (diagram, plot, bars, grid, network)']);
    for (const one of drawings) expect(having({ "stages[0].lessons[0].body": [body[0], one] })).toEqual([]);
  });

  it("fails on a drawing that does not say what it shows", () => {
    const body = "stages[0].lessons[0].body";
    const [bar, cell, network] = [`${body}[5].groups[0].bars[0]`, `${body}[6].rows[0].cells`, `${body}[7]`];
    expect(having({ [`${bar}.value`]: 80 })).toEqual([`${bar}.text: "90,5%" does not say 80`]);
    expect(having({ [`${bar}.text`]: "190,5%" })).toEqual([`${bar}.text: "190,5%" does not say 90,5`]);
    expect(having({ [`${bar}.value`]: -1 })).toEqual([`${bar}.value: not an amount (zero or more)`]);
    expect(having({ [`${bar}.value`]: 101 })).toEqual([`${bar}.value: 101 is over the most, 100`]);
    expect(having({ [`${body}[5].groups[0].most`]: 0 })).toEqual([`${body}[5].groups[0].most: not more than zero`]);
    expect(having({ [`${cell}[0].text`]: "0,5" })).toEqual([`${cell}[0].text: "0,5" does not say −0,5`]);
    expect(having({ [`${cell}[0].value`]: -2 })).toEqual([`${cell}[0].value: -2 is over the most, 1`]);
    expect(having({ [`${body}[6].columns`]: ["a", "b", "c"] })).toEqual([`${body}[6].rows[0]: 2 cells under 3 columns`]);
    expect(having({ [`${network}.links[0].to`]: "fim" })).toEqual([`${network}.links[0].to: no circle "fim"`]);
    expect(having({ [`${network}.layers[1][0].value`]: "5" })).toEqual([`${network}.description: does not say "5"`]);
    expect(having({ [`${network}.description`]: "A entrada, 2, vai para a saída com peso 13 e dá 6." })).toEqual([`${network}.description: does not say "3"`]);
    expect(having({ [`${network}.layers[1][0].label`]: "entrada", [`${network}.links[0].to`]: "entrada" })).toEqual([`${network}.layers: "entrada" is there twice`]);
  });

  it("fails on a repeated id of any kind, in the same stage or in another", () => {
    const first = good().stages[0];
    expect(having({ "stages[1].id": "map" })).toContain('stage "map": repeated id');
    expect(having({ "stages[1].lessons": first?.lessons })).toEqual(['lesson "one": repeated id']);
    expect(having({ "stages[1].items[0]": first?.items[0] })).toEqual(['item "class": repeated id']);
    expect(having({ "stages[0].items[1].id": "class" })).toEqual(['item "class": repeated id']);
    expect(having({ "stages[1].exercise": first?.exercise })).toEqual(['exercise "try": repeated id']);
    expect(having({ "stages[1].questions[0]": first?.questions[0] })).toEqual(['question "map-a": repeated id']);
    expect(having({ "glossary[1]": good().glossary[0] })).toEqual(['glossary "token": repeated id']);
  });

  it("fails on a broken internal link, wherever the text is", () => {
    for (const path of ["stages[0].lessons[0].body[2].rows[0][0]", "stages[0].lessons[0].standing.known", "stages[0].items[0].why", "stages[0].exercise.doneWhen", "stages[0].questions[0].answer", "glossary[0].definition"]) {
      for (const to of ["glossary:nope", "stage:token", "token", ""]) {
        expect(having({ [path]: `Veja [isto](${to}).` })).toEqual([`${path}: broken link to "${to}"`]);
      }
    }
    for (const bad of ["[](stage:maths)", "[isto](stage:maths", "isto](stage:maths)"]) {
      expect(having({ "stages[0].why": bad })).toEqual(["stages[0].why: a link that is not [words](kind:id)"]);
    }
    expect(having({ "stages[0].title": "[Mapa](stage:maths)" })).toEqual(["stages[0].title: takes no link"]);
  });

  it("fails on an outside link without the date it was checked", () => {
    for (const path of ["stages[0].items[0].checkedOn", "stages[0].lessons[0].sources[0].checkedOn"]) {
      for (const none of [undefined, null, ""]) expect(having({ [path]: none })).toEqual([`${path}: missing, the link has no date it was checked`]);
      for (const bad of ["22/12/2026", "2026-02-30", "2026-12", 2026]) expect(having({ [path]: bad })).toEqual([`${path}: not a day (YYYY-MM-DD)`]);
      expect(having({ [path]: "2999-01-01" })).toEqual([`${path}: in the future`]);
    }
    for (const text of ["Veja https://example.org.", "Veja [isto](https://example.org).", "Veja www.example.org."]) {
      expect(having({ "stages[0].why": text })).toEqual(["stages[0].why: an outside link in the text; make it an item or a source, with the date it was checked"]);
    }
  });

  it("fails on a stage with a part still to be written", () => {
    const said = (what: string) => `stage "maths": ${what}`;
    const { items = [], questions = [] } = good().stages[1] ?? {};
    expect(having({ "stages[1].lessons": [] })).toEqual([said("0 lessons, at least 1")]);
    expect(having({ "stages[1].exercise": null })).toEqual([said("no exercise")]);
    expect(having({ "stages[1].questions": [] })).toEqual([said("0 questions, at least 3")]);
    expect(having({ "stages[1].questions": questions.slice(1) })).toEqual([said("2 questions, at least 3")]);
    expect(having({ "stages[1].items": items.slice(1) })).toEqual([said("0 essential items, at least 1"), said("3 items, at least 4")]);
  });

  it("fails on more than four essential items, eight items or five questions in a stage", () => {
    /** `n` items, the first `essential` of them essential. */
    const items = (n: number, essential: number) => Array.from({ length: n }, (_, i) => item(`i${i}`, i < essential));
    const questions = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `q${i}`, question: "Sim?", answer: "Sim." }));
    expect(having({ "stages[0].items": items(5, 4) })).toEqual([]);
    expect(having({ "stages[0].items": items(5, 5) })).toEqual(['stage "map": 5 essential items, at most 4']);
    expect(having({ "stages[0].items": items(8, 1) })).toEqual([]);
    expect(having({ "stages[0].items": items(9, 1) })).toEqual(['stage "map": 9 items, at most 8']);
    expect(having({ "stages[0].questions": questions(5) })).toEqual([]);
    expect(having({ "stages[0].questions": questions(6) })).toEqual(['stage "map": 6 questions, at most 5']);
  });
});
