import type { ContentItem, Exercise, Lesson, Question } from "@/content";
import { stage } from "./stage";

export const lesson = (id: string, minutes = 5): Lesson => ({
  id, title: `Título ${id}`, minutes, sources: [],
  body: [{ kind: "text", text: `Texto ${id} com [um termo](glossary:token).` }],
  standing: { known: "Sabido.", simplified: "Simplificado.", debated: "Debatido." },
});
export const item = (id: string, essential: boolean, minutes = 10): ContentItem => ({
  id, essential, minutes, title: `Item ${id}`, author: "Alguém", url: "https://example.org/item", checkedOn: "2026-12-01",
  type: "article", language: "en", level: "beginner", access: "free", why: "Vale o tempo.",
});
const exercise: Exercise = { id: "ex", title: "Fazer", minutes: 30, task: [{ kind: "list", items: ["Um passo"] }], doneWhen: "Funciona." };
const question: Question = { id: "q", question: "Por quê?", answer: "Porque sim." };

/** A stage with every part: two lessons, an essential and an extra item, an exercise and a question. */
export const FULL = stage({
  id: "full", number: 0, title: "Etapa cheia", why: "Importa.",
  lessons: [lesson("one"), lesson("two")], exercise, questions: [question], complete: true,
  items: [{ ...item("extra", false), url: "https://example.org/extra" }, { ...item("must", true), url: "https://example.org/must" }],
});
