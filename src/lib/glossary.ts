// The glossary in the order he reads it, and the search in it.
import type { Term } from "@/content";

/** With no accents and no capitals: he types "parametro" and finds "Parâmetro". */
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** In alphabetical order. A search looks in the name and in the definition, and the names come first. */
export function findTerms(glossary: readonly Term[], search: string, words: (t: Term) => string): Term[] {
  const wanted = plain(search);
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "pt-BR"));
  const named = sorted.filter((t) => plain(t.term).includes(wanted));
  return [...named, ...sorted.filter((t) => !named.includes(t) && plain(words(t)).includes(wanted))];
}
