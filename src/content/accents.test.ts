import { describe, expect, it } from "vitest";
import { pt } from "@/text/pt";
import { glossary, stages } from ".";

// What has no right form without its accent in Portuguese: endings, and common words. A word that is also right without one
// (`critica`, `esta`, `continua`) needs a reader, and the name of a file or a column in an example has none.
const BARE = [
  /^\p{L}+(?:cao|coes|soes|avel|ivel|aveis|iveis|encia|encias|ancias|ario|arios|orio|ogico|ogica)$/u,
  new RegExp(`^(?:${[
    "nao", "sao", "estao", "entao", "voce", "voces", "tambem", "ate", "ja", "so", "ai", "tres", "porem", "alem", "atraves", "alguem", "ninguem", "apos",
    "numero", "numeros", "codigo", "codigos", "pagina", "paginas", "maquina", "maquinas", "proximo", "proxima", "ultimo", "ultima", "unico", "unica", "possivel",
    "dificil", "facil", "util", "nivel", "rapido", "rapida", "tecnica", "tecnicas", "logica", "matematica", "metodo", "indice", "video", "videos", "ingles", "portugues",
    "varios", "varias", "propria", "proprio", "proprias", "proprios", "serie", "area", "areas", "camara", "sera", "tera", "media", "medias", "lingua", "linguas", "licao", "licoes",
  ].join("|")})$`, "u"),
];
/** Right as they are, and like one of those: a folder of an example, a verb, a name. */
const RIGHT = new Set(["relatorios", "influencia", "mario"]);

const bare = (text: string): string[] =>
  (text.replace(/\]\([a-z]+:[^)]*\)/g, "]").toLowerCase().match(/[\p{L}]+/gu) ?? []).filter((w) => !RIGHT.has(w) && BARE.some((rule) => rule.test(w)));

/** Every text he reads, with where it is. What others wrote, a title or an author, is as they wrote it; an address or a kind is no text. */
const NO_TEXT = ["url", "id", "kind", "type"];
function texts(value: unknown, path: string): [path: string, text: string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return [[path, String(value)]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, v]) => (NO_TEXT.includes(key) || ("url" in value && (key === "title" || key === "author")) ? [] : texts(v, `${path}.${key}`)));
}

describe("the accents", () => {
  it("are on every word of the site that needs one", () => {
    const all = [...texts(stages, "stages"), ...texts(glossary, "glossary"), ...texts(pt, "pt")];
    expect(all.length).toBeGreaterThan(4000);
    expect(all.flatMap(([path, text]) => bare(text).map((w) => `${path}: ${w}`))).toEqual([]);
  });

  it("are missed in a word that has no other form, and not in one that has", () => {
    expect(bare("Voce nao ve a licao, so a [solucao](glossary:nao) possivel.")).toEqual(["voce", "nao", "licao", "so", "solucao", "possivel"]);
    expect(bare("O modelo critica a própria lição e continua; esta ideia basta.")).toEqual([]);
  });
});
