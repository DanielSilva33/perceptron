import { expect, it } from "vitest";
import type { Term } from "@/content";
import { findTerms } from "./glossary";

const term = (id: string, name: string, definition: string): Term => ({ id, term: name, definition });
const TERMS = [term("token", "Token", "Pedaço de texto."), term("parameter", "Parâmetro", "Número do modelo."), term("epoch", "Época", "Uma volta nos dados, token a token.")];
const find = (search: string) => findTerms(TERMS, search, (t) => t.definition).map((t) => t.id);

it("lists every term in alphabetical order, accents and all", () => {
  expect(find("")).toEqual(["epoch", "parameter", "token"]);
});

it("finds a term with no accents or capitals, by its name first and then by its definition", () => {
  expect(find(" PARAMETRO ")).toEqual(["parameter"]);
  expect(find("token")).toEqual(["token", "epoch"]);
  expect(find("numero")).toEqual(["parameter"]);
  expect(find("xyz")).toEqual([]);
});
