import { Fragment, type ReactNode } from "react";
import { glossary, stages, type Block, type Prose as ProseText } from "@/content";
import { href } from "@/lib/router";
import { Bars, Card, cx, Network, ShadeGrid } from "@/ui";
import { Plot } from "./Plot";
import "./Prose.css";

const LINK = /\[([^[\]]*)\]\((glossary|stage|lesson):([^()]*)\)/g;
/** The words alone, for a name or a hint. */
export const plain = (prose: ProseText) => prose.replace(LINK, "$1");

/** Where a link of the content goes. The content check has already failed the gate on one that goes nowhere. */
function target(kind: string, id: string): { href: string; title?: string } {
  if (kind === "stage") return { href: href.stage(id) };
  if (kind === "lesson") {
    const stage = stages.find((s) => s.lessons.some((l) => l.id === id));
    return { href: stage ? href.lesson(stage.id, id) : href.roadmap };
  }
  const term = glossary.find((t) => t.id === id);
  return { href: href.term(id), title: term && plain(term.definition) };
}

/** A text of the content, with its links. */
export function Prose({ children }: { children: ProseText }) {
  const parts = [];
  let from = 0;
  for (const m of children.matchAll(LINK)) {
    const [all, words = "", kind = "", id = ""] = m;
    parts.push(children.slice(from, m.index), <a className="link" {...target(kind, id)}>{words}</a>);
    from = m.index + all.length;
  }
  parts.push(children.slice(from));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

/** The body of a lesson or of an exercise. */
export function Blocks({ blocks }: { blocks: readonly Block[] }) {
  return blocks.map((b, i) => <BlockView key={i} block={b} />);
}

const Captioned = ({ caption, children }: { caption: string; children: ReactNode }) => (
  <figure className="block"><figcaption>{caption}</figcaption>{children}</figure>
);

function BlockView({ block: b }: { block: Block }) {
  switch (b.kind) {
    case "text":
      return <p className="block"><Prose>{b.text}</Prose></p>;
    case "list":
      return <ul className="block">{b.items.map((item, i) => <li key={i}><Prose>{item}</Prose></li>)}</ul>;
    case "table":
      return (
        <div className="block block-table">
          <table>
            <thead><tr>{b.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {b.rows.map((row, i) => (
                // The heading again in each cell: on a phone, a row is a small list.
                <tr key={i}>{row.map((cell, j) => <td key={j} data-head={b.head[j]}><Prose>{cell}</Prose></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "diagram":
      return (
        <figure className="block">
          <figcaption>{b.caption}</figcaption>
          {/* More than four do not fit in a line. */}
          <ol className={cx("diagram", b.steps.length <= 4 && "in-line")}>
            {b.steps.map((s, i) => (
              <Card as="li" key={i}>
                <strong>{s.title}</strong>
                <span><Prose>{s.text}</Prose></span>
              </Card>
            ))}
          </ol>
        </figure>
      );
    case "plot":
      return <Plot plot={b} />;
    case "bars":
      return <Captioned caption={b.caption}><Bars groups={b.groups} /></Captioned>;
    case "grid":
      return <Captioned caption={b.caption}><ShadeGrid corner={b.corner} columns={b.columns} rows={b.rows} most={b.most} /></Captioned>;
    case "network":
      return <Captioned caption={b.caption}><Network description={b.description} layers={b.layers} links={b.links} /></Captioned>;
  }
}
