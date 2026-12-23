// Made-up content for scripts/parts.mjs: the site itself never loads it. The links go to example.org on purpose.
import type { ContentItem, Stage, Term } from "@/content";
import { ITEM_TYPES, LANGUAGES, LEVELS } from "@/content/types";

const items = (stage: string, n: number): ContentItem[] => Array.from({ length: n }, (_, i) => ({
  id: `${stage}-${i}`,
  title: `Exemplo ${i + 1} de ${stage}`,
  author: "Universidade de Exemplo",
  url: "https://example.org/",
  checkedOn: "2026-12-01",
  type: ITEM_TYPES[i % ITEM_TYPES.length] ?? "class",
  language: LANGUAGES[i % LANGUAGES.length] ?? "pt",
  // No beginner paper: a pair of filters with nothing in it.
  level: LEVELS[i % ITEM_TYPES.length === 3 ? 2 : i % 2] ?? "beginner",
  minutes: 15 * (i + 1),
  access: "free",
  why: "Uma linha sobre por que este item vale o tempo dele.",
  essential: i < 2,
}));

const stage = (id: string, number: number, title: string, n: number): Stage => ({
  id, number, title, question: "Que pergunta esta etapa responde?", why: null, complete: false, lessons: [], items: items(id, n), exercise: null, questions: [],
});

export const SAMPLE: readonly Stage[] = [stage("one", 0, "Primeira etapa", 6), stage("two", 1, "Segunda etapa", 5), stage("three", 2, "Terceira etapa", 0)];

/** As many as the glossary may have one day, in alphabetical order: "Termo 001" to "Termo 132". */
export const SAMPLE_TERMS: readonly Term[] = Array.from({ length: 132 }, (_, i) => {
  const n = String(i + 1).padStart(3, "0");
  return { id: `term-${n}`, term: `Termo ${n}`, definition: `Uma frase que explica o termo ${n}, do tamanho das que o glossário tem.` };
});

/** One drawing of each kind, with every look a part of it can have. */
export const DRAWN = {
  bars: [{ title: "Exemplo", most: 100, bars: [{ label: "Tudo", value: 100, text: "100%" }, { label: "Pouco", value: 9, text: "9%" }, { label: "Nada", value: 0, text: "0%" }] }],
  grid: {
    corner: "Exemplo", most: 1, columns: ["a", "b", "c"],
    rows: [{ label: "um", cells: [{ value: 1, text: "1" }, { value: 0.5, text: "0,5" }, { value: null, text: "futuro" }] }, { label: "dois", cells: [{ value: -1, text: "−1" }, { value: -0.5, text: "−0,5" }, { value: 0, text: "0" }] }],
  },
  network: {
    description: "Duas entradas, 1 e 4, vão para a soma, 5, com peso 1 cada uma.",
    layers: [[{ label: "Entrada 1", value: "1" }, { label: "Entrada 2", value: "4" }], [{ label: "Soma", value: "5" }]],
    links: [{ from: "Entrada 1", to: "Soma", label: "1" }, { from: "Entrada 2", to: "Soma", label: "1" }],
  },
};

/** The words of the page with the parts. */
export const words = {
  title: "Shared parts, side by side",
  states: { rest: "Rest", hover: "Hover", focus: "Focus", on: "On", disabled: "Disabled" },
  none: "–",
  parts: { button: "Button", link: "ButtonLink", check: "Check", select: "Select", field: "TextField", area: "TextArea", menu: "MenuItem", menuDone: "MenuItem, done", cardLink: "CardLink", card: "Card", pill: "Pill", pillNew: "Pill, new", pages: "Pages", bars: "Bars", grid: "ShadeGrid", network: "Network" },
  sample: "Exemplo",
};
