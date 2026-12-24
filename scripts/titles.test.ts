import { describe, expect, it } from "vitest";
import { missingWords, titlesOf } from "./titles";

describe("the title of a page", () => {
  it("is read from the tab, the headings and what the page gives to share, with its signs", () => {
    const html = `<head><title data-x="1">Q&amp;A &#8211; It&#x27;s\n here</title><meta name="description" content="No"><meta content='Shared "one"' property="og:title"></head><h1><a href="/">A <b>big</b> idea</a></h1><h3>No</h3>`;
    expect(titlesOf(html)).toEqual(["Q&A – It's here", "A big idea", 'Shared "one"']);
    expect(titlesOf("<p>Nothing</p>")).toEqual([]);
  });

  it("is ours with other words around it, another case, accent or sign", () => {
    expect(missingWords("Attention Is All You Need", ["arXiv", "[1706.03762] Attention is all you need"])).toEqual([]);
    expect(missingWords("Introdução à IA: visão geral", ["introducao a ia - visao geral | USP"])).toEqual([]);
  });

  it("is not ours when a word is in none, or only in another title", () => {
    expect(missingWords("Attention Is All You Need", ["Page not found"])).toEqual(["attention", "is", "all", "you", "need"]);
    expect(missingWords("Scaling Laws", ["Scaling", "Laws of physics"])).toEqual(["laws"]);
    expect(missingWords("Scaling Laws", [])).toEqual(["scaling", "laws"]);
  });
});
