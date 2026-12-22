// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { addressProblems } from "./addresses";

// Every file but the tests, which hold wrong addresses on purpose. A file of a new kind fails until the check can read it.
const sources = import.meta.glob<string>(["/src/**/*", "!/src/**/*.{test,spec}.{ts,tsx}"], { query: "?raw", import: "default", eager: true });
// The two main.tsx export nothing and draw a page when they are loaded; their source is read like the others.
const modules = import.meta.glob(["/src/**/*.{ts,tsx}", "!/src/**/*.{test,spec}.{ts,tsx}", "!/src/main.tsx", "!/src/parts/main.tsx"], { eager: true });

const FILE = "/src/a.ts";
const NOT_WHOLE = "does not stand whole and unescaped in the source";
/** The problems of one address, written plainly. */
const of = (address: string) =>
  addressProblems({ [FILE]: `export const url = ${JSON.stringify(address)};` }).map((p) => p.slice(p.lastIndexOf('": ') + 3));

describe("the outside addresses of src", () => {
  it("each opens what its source shows", () => {
    expect(addressProblems(sources, modules)).toEqual([]);
  });

  it("are looked for in every file, with its text and its values", () => {
    for (const file of ["/src/content/stages/map.ts", "/src/content/glossary.ts", "/src/text/pt.ts", "/src/views/StagePage.tsx", "/src/test/content.ts"]) {
      expect(sources[file]).toMatch(/\S/);
      expect(Object.keys(modules[file] as object)).not.toEqual([]);
    }
    expect(sources["/src/main.tsx"]).toMatch(/\S/);
    expect(sources["/src/parts/main.tsx"]).toMatch(/\S/);
    expect(sources["/src/index.css"]).toMatch(/\S/);
  });
});

describe("the address check", () => {
  it("accepts the addresses of real sources", () => {
    for (const good of [
      "https://arxiv.org/abs/1706.03762", "https://example.org", "https://cs231n.stanford.edu/", "https://www.3blue1brown.com/topics/neural-networks",
      "https://www.youtube.com/watch?v=aircAruvnKk&t=10s#a", "https://medium.com/@someone/a-post:1", "https://www.usp.edu.br/ia", "https://pt.wikipedia.org/wiki/Aten%C3%A7%C3%A3o",
    ]) expect([good, ...of(good)]).toEqual([good]);
  });

  it("fails on an address that is not https", () => {
    for (const bad of ["http://example.org/", "ftp://example.org/"]) expect(of(bad)).toEqual(["not https"]);
    for (const bad of ["//example.org/", "\\\\example.org/", "www.example.org", "https:example.org", "https:/example.org/", "/\t/example.org/", "\\\n/example.org/", "/\r\n/example.org/", " https://example.org/"]) expect(of(bad)).toContain("not https");
  });

  it("fails on a user or a port", () => {
    for (const bad of ["https://arxiv.org@example.org/", "https://arxiv.org%2Fabs@example.org/"]) expect(of(bad)).toEqual(["holds a user"]);
    expect(of("https://example.org:8443/")).toEqual(["holds a port"]);
    expect(of("https://example.org:443/")).toContain("holds a port");
  });

  it("fails on a character outside plain ASCII, and shows which", () => {
    const problem = "holds a space or a character outside plain ASCII";
    for (const bad of ["https://ex\u0430mple.org/", "https://example.org/a\u200bb", "https://example.org/ação", "https://example.org/a b", "https://exam\tple.org/"]) expect(of(bad)).toContain(problem);
    expect(addressProblems({ [FILE]: 'export const url = "https://ex\u0430mple.org/";' })).toEqual([`${FILE}: "https://ex\\u0430mple.org/": ${problem}`]);
  });

  it("fails on a host written to look like another", () => {
    expect(of("https://xn--exmple-4nf.org/")).toEqual(["the host stands for letters outside plain ASCII"]);
    for (const bad of ["https://Example.org/", "https://93.184.216.34/", "https://localhost/", "https://example.dev./"]) expect(of(bad)).toEqual(["the host is not a plain name in lower case"]);
    for (const bad of ["https://distill.org.example.com/", "https://distill-org.example.com/", "https://distill.org-abs.example.com/"]) expect(of(bad)).toEqual(["the host has the ending of another inside it"]);
    for (const [bad, known] of [
      ["huggingface.co.example.com", "huggingface.co"], ["huggingface-co.example.com", "huggingface.co"], ["hugging-face.co.example.com", "huggingface.co"],
      ["github.io.example.com", "github.io"], ["www.g1thub.io-a.example.com", "github.io"], ["deepmind.google.example.com", "deepmind.google"],
      ["github.com.co", "github.com"], ["arxiv.org.ai", "arxiv.org"], ["huggingface.co.github.io", "huggingface.co"],
    ]) expect(of(`https://${bad}/`)).toEqual([`the host has ${known} inside it`]);
    for (const good of ["someone.github.io", "docs.github.com", "summit.education", "submit.edu.br"]) expect(of(`https://${good}/`)).toEqual([]);
    for (const [bad, known] of [["arx1v.org", "arxiv.org"], ["www.g00gle.com", "google.com"], ["rnit.edu", "mit.edu"], ["hugging-face.co", "huggingface.co"]]) {
      expect(of(`https://${bad}/`)).toEqual([`the host looks like ${known}`]);
    }
    // Also like one that only another file of the site has.
    expect(addressProblems({ "/src/a.ts": 'export const a = "https://distill.pub/";', "/src/b.css": "a { background: url(https://dist1ll.pub/) }" })).toEqual([
      '/src/a.ts: "https://distill.pub/": the host looks like dist1ll.pub', '/src/b.css: "https://dist1ll.pub/": the host looks like distill.pub',
    ]);
    expect(addressProblems({ [FILE]: 'export const a = ["https://distill.pub/", "https://distill.pub.example.com/"];' })).toEqual([
      `${FILE}: "https://distill.pub.example.com/": the host has distill.pub inside it`,
    ]);
  });

  it("fails on an address the browser changes before it opens it", () => {
    for (const bad of ["https://example.org/a/../b", "https://example.org\\a", "https:///example.org/"]) expect(of(bad)).toContain("the browser opens another address");
    expect(of("https://example.org/a/../b")).toEqual(["the browser opens another address"]);
  });

  it("fails on an address written with an escape", () => {
    const wrong = (file: string) => [`${file}: "https://example.org/": ${NOT_WHOLE}`];
    for (const text of ['"\\u0068ttps://example.org/"', "'https://ex\\x61mple.org/'", "`https:\\/\\/example.org/`", '"https://example\\\n.org/"']) {
      expect(addressProblems({ [FILE]: `export const url = ${text};` })).toEqual(wrong(FILE));
      // The same address written plainly in a comment or in the next line does not cover it.
      expect(addressProblems({ [FILE]: `// https://example.org/\nexport const url = ${text}, b = "https://example.org/";` })).toEqual(wrong(FILE));
    }
    for (const jsx of ['<a href="https&#58;//example.org/" />', "<a>https:&#47;/example.org/</a>"]) {
      expect(addressProblems({ "/src/a.tsx": `export const A = () => ${jsx};` })).toEqual(wrong("/src/a.tsx"));
    }
    for (const css of ["url(\\68 ttps://example.org/)", 'url("https:\\/\\/example.org/")', "u\\72l(https://example.org/)"]) {
      expect(addressProblems({ "/src/a.css": `/* it's */ a { background: ${css} }` })).toEqual(wrong("/src/a.css"));
    }
  });

  it("fails on an address written in pieces, in the source or only in its value", () => {
    for (const text of ['"https://example.org/" + id', 'id + ("https://example.org/" as string)', "`https://example.org/${id}`", "`${id}: veja https://example.org/`"]) {
      expect(addressProblems({ [FILE]: `const id = "a"; export const url = ${text};` })).toEqual([`${FILE}: "https://example.org/": ${NOT_WHOLE}`]);
    }
    const built = 'const base = "https://example.org/";\nexport const list = [{ url: base.concat("a") }];';
    const value = { list: [{ url: "https://example.org/a" }] };
    expect(addressProblems({ [FILE]: built }, { [FILE]: value })).toEqual([`${FILE}: "https://example.org/a": ${NOT_WHOLE}`]);
    // The rules see what it opens, not only that it was built.
    expect(addressProblems({ [FILE]: "" }, { [FILE]: { url: "http://example.org/" } })).toEqual([`${FILE}: "http://example.org/": ${NOT_WHOLE}`, `${FILE}: "http://example.org/": not https`]);
  });

  it("looks for the text of a value in its own file and the ones it imports, and in no other", () => {
    const whole = 'export const url = "https://example.org/a";';
    const value = { url: "https://example.org/a" };
    const files = (b: string) => ({ "/src/a/index.ts": whole, "/src/b.ts": b, "/src/c.ts": 'export * from "./b";' });
    for (const from of ["./a", "@/a", "./a/index"]) {
      expect(addressProblems(files(`export { url } from "${from}";`), { "/src/b.ts": value, "/src/c.ts": value })).toEqual([]);
    }
    expect(addressProblems(files("export const url = build();"), { "/src/b.ts": value })).toEqual([`/src/b.ts: "https://example.org/a": ${NOT_WHOLE}`]);
  });

  it("fails on a kind of file it cannot read", () => {
    expect(addressProblems({ "/src/a.svg": "<svg />" })).toEqual(["/src/a.svg: a kind of file the address check cannot read"]);
  });
});
