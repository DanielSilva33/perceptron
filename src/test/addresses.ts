// The address check: every outside address in the files of src must open what a reviewer reads in them. addresses.test.ts
// runs it in the gate; the site itself does not load it.
//
// It looks twice. In the source: every string, template, JSX text and CSS value, with what it means next to how it is
// written. And in the values: everything the modules export, so an address built by code is seen as it opens. What it
// cannot see is an address that a function builds from whole parts when it is called.
import ts from "typescript";

/** Hosts that readers trust on sight, so the ones worth imitating. The hosts of the site itself are added to them. */
const KNOWN = [
  "anthropic.com", "arxiv.org", "claude.com", "deepmind.google", "github.com", "github.io", "google.com", "harvard.edu",
  "huggingface.co", "microsoft.com", "mit.edu", "nvidia.com", "openai.com", "pytorch.org", "stanford.edu", "wikipedia.org", "youtube.com",
];

/** The text is an address, also in the ways only a browser takes for one: no scheme, one slash, a backslash. */
const IS_ONE = /^[^!-~]*(?:[a-z][a-z0-9+.-]*:\/\/|[\\/]{2}|https?:[^ ]|www\.)/i;
/** An address in the middle of other text. */
const HAS_ONE = /(?:[a-z][a-z0-9+.-]*:\/\/|\bwww\.)[^\s"'<>]*/gi;
// A browser drops tabs and line breaks before it reads an address: "/\t/example.org/" opens //example.org/. The address
// keeps them, so the rules report it as it is.
const addresses = (text: string): string[] => (IS_ONE.test(text.replace(/[\t\r\n]/g, "")) ? [text] : (text.match(HAS_ONE) ?? []));

const authority = (address: string) => /^[^/]*\/\/([^/?#\\]*)/.exec(address)?.[1] ?? "";
const hostOf = (address: string) => authority(address).replace(/^.*@/, "").replace(/:\d*$/, "");

/** The same for two hosts whose letters look the same: 0 and o; 1, i and l; 5 and s; rn and m; vv and w. */
const letters = (host: string) =>
  host.toLowerCase().replace(/0/g, "o").replace(/[1i]/g, "l").replace(/5/g, "s").replace(/rn/g, "m").replace(/vv/g, "w");
/** The same also with a hyphen or not. */
const look = (host: string) => letters(host).replace(/-/g, "");
const under = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);
/** The host has the other in it, from the start of a name and with more after it. The dots of the other may be hyphens. */
const holds = (host: string, other: string) => {
  if (!/^[a-z0-9.-]+$/i.test(other)) return false; // Not a plain name: another rule stops it.
  const names = look(other).split(".").map((name) => [...name].join("-*"));
  return new RegExp(`(?:^|[.-])${names.join("[.-]+")}[.-]`).test(letters(host));
};

type Rule = (address: string, hosts: readonly string[]) => string | false;
const RULES: readonly Rule[] = [
  (a) => !/^https:\/\//.test(a) && "not https",
  (a) => authority(a).includes("@") && "holds a user",
  (a) => /:\d*$/.test(authority(a)) && "holds a port",
  (a) => /[^!-~]/.test(a) && "holds a space or a character outside plain ASCII",
  (a) => /(?:^|\.)xn--/i.test(hostOf(a)) && "the host stands for letters outside plain ASCII",
  // The last part of a name is letters. This also stops an IP address, which says nothing of whose it is.
  (a) => /^[!-~]*$/.test(hostOf(a)) && !/^(?:[a-z0-9-]+\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/.test(hostOf(a)) && "the host is not a plain name in lower case",
  // github.io.example.com, github-io.example.com and github.com.co. A real google.com.br fails too: nothing in the name
  // tells it from github.com.co.
  (a, hosts) => {
    const host = hostOf(a);
    const other = hosts.find((h) => !under(host, h) && holds(host, h));
    return other !== undefined && `the host has ${other} inside it`;
  },
  // The same for a host that is in no list: distill.org.example.com. An ending before a country's, as in usp.edu.br, is a real one.
  (a) => /[.-](?:com|org|net|edu|gov)(?:-|\.(?![a-z]{2}$))/.test(hostOf(a)) && "the host has the ending of another inside it",
  (a, hosts) => {
    const host = hostOf(a);
    const other = hosts.find((h) => !under(host, h) && under(look(host), look(h)));
    return other !== undefined && `the host looks like ${other}`;
  },
  // A browser rewrites some addresses before it opens them: /a/../b, a backslash, a missing slash.
  (a) => {
    const opens = URL.canParse(a) ? new URL(a).href : "";
    return /^[!-~]*$/.test(a) && opens.toLowerCase() !== a.toLowerCase() && opens !== `${a}/` && "the browser opens another address";
  },
];

/** The texts of a file: as they are written, as they are read, and the ones that are only a part of a text. */
interface Texts { written: string[]; read: string[]; parts: string[] }

const isTemplatePart = (n: ts.Node): n is ts.TemplateHead | ts.TemplateMiddle | ts.TemplateTail =>
  ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n);

/** An operand of `+` or `+=`, in brackets or not. */
const isAdded = ({ parent }: ts.Node): boolean =>
  ts.isParenthesizedExpression(parent) || ts.isAsExpression(parent) || ts.isSatisfiesExpression(parent)
    ? isAdded(parent)
    : ts.isBinaryExpression(parent) && [ts.SyntaxKind.PlusToken, ts.SyntaxKind.PlusEqualsToken].includes(parent.operatorToken.kind);

function eachNode(file: string, code: string, see: (n: ts.Node, tree: ts.SourceFile) => void) {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.ESNext, true);
  const walk = (n: ts.Node) => { see(n, tree); ts.forEachChild(n, walk); };
  walk(tree);
}

function scriptTexts(file: string, source: string): Texts {
  const found: Texts = { written: [], read: [], parts: [] };
  eachNode(file, source, (n, tree) => {
    if (ts.isJsxText(n)) found.written.push(n.getFullText(tree));
    else if (ts.isStringLiteralLike(n) || isTemplatePart(n)) {
      found.written.push(n.getText(tree).replace(/^["'`}]|(?:["'`]|\$\{)$/g, ""));
      if (isTemplatePart(n) || isAdded(n)) found.parts.push(n.text);
    }
  });
  // Read from the compiled file: only there are the entities of JSX (`&#58;`) what they stand for.
  const { outputText } = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
  });
  eachNode(`${file}.js`, outputText, (n) => { if (ts.isStringLiteralLike(n) || isTemplatePart(n)) found.read.push(n.text); });
  return found;
}

function cssTexts(source: string): Texts {
  // A comment is matched so that a quote or an address in it is not taken for a value.
  const values = (css: string) =>
    [...css.matchAll(/\/\*[\s\S]*?\*\/|url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)|"([^"]*)"|'([^']*)'/gi)]
      .map((m) => m.slice(1).find((v) => v !== undefined) ?? "");
  const plain = source.replace(/\\(?:([0-9a-f]{1,6})\s?|\r?\n|(.))/gi, (_, hex?: string, one?: string) =>
    (hex ? String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)) : (one ?? "")));
  return { written: values(source), read: values(plain), parts: [] };
}

/** Every text in what a module exports. */
function valuesIn(v: unknown, seen = new Set<unknown>()): string[] {
  if (typeof v === "string") return [v];
  if (typeof v !== "object" || v === null || seen.has(v)) return [];
  seen.add(v);
  return (v instanceof Map || v instanceof Set ? [...v] : Object.values(v)).flatMap((one: unknown) => valuesIn(one, seen));
}

/** The address with what the eye would miss written out. */
const show = (address: string) => JSON.stringify(address).replace(/[^ -~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);

const HERE = import.meta.url;

/** The file and all it imports, by any number of steps: where a value it exports may come from. */
function origins(file: string, sources: Record<string, string>, all = new Set<string>()): Set<string> {
  if (all.has(file)) return all;
  all.add(file);
  for (const { fileName } of ts.preProcessFile(sources[file] ?? "").importedFiles) {
    if (!/^(?:\.|@\/)/.test(fileName)) continue;
    const path = new URL(fileName.replace(/^@\//, "/src/"), new URL(file, HERE)).pathname.replace(/\/$/, "");
    const target = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((end) => path + end).find((p) => p in sources);
    if (target !== undefined) origins(target, sources, all);
  }
  return all;
}

/**
 * What is wrong with the outside addresses; empty when nothing is. `sources` is the text of each file and `modules` what
 * the scripts among them export, both by path from the root of the project (`/src/content/index.ts`).
 */
export function addressProblems(sources: Record<string, string>, modules: Record<string, unknown> = {}): string[] {
  const texts = new Map<string, Texts>();
  const found = new Set<string>();
  for (const [file, source] of Object.entries(sources)) {
    if (/\.tsx?$/.test(file)) texts.set(file, scriptTexts(file, source));
    else if (file.endsWith(".css")) texts.set(file, cssTexts(source));
    else found.add(`${file}: a kind of file the address check cannot read`);
  }

  const all: [file: string, address: string][] = [];
  const notWhole = (file: string, address: string) => found.add(`${file}: ${show(address)}: does not stand whole and unescaped in the source`);
  for (const [file, { written, read, parts }] of texts) {
    // One written for each one read, so an escaped address does not pass for a plain one next to it.
    const left = written.flatMap(addresses);
    for (const address of read.flatMap(addresses)) {
      all.push([file, address]);
      const i = left.indexOf(address);
      if (i < 0) notWhole(file, address);
      else left.splice(i, 1);
    }
    for (const address of parts.flatMap(addresses)) notWhole(file, address);
  }
  for (const [file, exported] of Object.entries(modules)) {
    const written = new Set([...origins(file, sources)].flatMap((f) => texts.get(f)?.written ?? []).flatMap(addresses));
    for (const address of valuesIn({ ...(exported as object) }).flatMap(addresses)) {
      if (written.has(address)) continue; // The rules see it in the file that holds it.
      all.push([file, address]);
      notWhole(file, address);
    }
  }

  const hosts = [...new Set([...KNOWN, ...all.map(([, address]) => hostOf(address)).filter(Boolean)])];
  for (const [file, address] of all) {
    for (const rule of RULES) {
      const problem = rule(address, hosts);
      if (problem) found.add(`${file}: ${show(address)}: ${problem}`);
    }
  }
  return [...found];
}
