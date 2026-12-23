import { useId } from "react";
import { cx } from "./cx";
import "./Drawing.css";
import "./Network.css";

export interface NetworkLink {
  /** The labels of two circles. */
  from: string;
  to: string;
  label: string;
}

const WIDE = 420;
/** What a circle takes from top to bottom, with its name under it. */
const ROW = 96;
const RADIUS = 26;

/** Circles in columns, each with its value in it and its name under it, joined by arrows with their weight. For a screen
 * reader it is one image, and `description` says all that is in it. */
export function Network({ description, layers, links }: { description: string; layers: readonly (readonly { label: string; value: string }[])[]; links: readonly NetworkLink[] }) {
  const head = useId();
  const tip = `url(#${head})`;
  const high = ROW * Math.max(...layers.map((l) => l.length)) + 8;
  // Room at the sides for the name of a circle, which is wider than the circle.
  const edge = Math.min(68, WIDE / (2 * layers.length));
  const step = (WIDE - 2 * edge) / Math.max(layers.length - 1, 1);
  const nodes = layers.flatMap((layer, i) => layer.map((n, j) => ({ ...n, x: edge + i * step, y: (high / layer.length) * (j + 0.5) - 10 })));
  const lines = links.flatMap(({ from, to, label }) => {
    const [a, b] = [nodes.find((n) => n.label === from), nodes.find((n) => n.label === to)];
    if (!a || !b) return [];
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    const on = (d: number) => ({ x: round(a.x + ((b.x - a.x) / far) * d), y: round(a.y + ((b.y - a.y) / far) * d) });
    const [start, end] = [RADIUS, far - RADIUS - 2];
    const flat = a.y === b.y;
    // Near where it starts: arrows that cross in the middle have their numbers apart. A flat one has it above.
    const words = on(flat ? (start + end) / 2 : start + (end - start) * 0.33);
    return [{ label, start: on(start), end: on(end), words: { ...words, y: words.y + (flat ? -9 : 4) } }];
  });
  return (
    <svg className={cx("drawing", "drawing-svg", "network")} viewBox={`0 0 ${WIDE} ${high}`} role="img" aria-label={description}>
      <defs>
        <marker id={head} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path className="network-head" d="M0 0 8 4 0 8z" />
        </marker>
      </defs>
      {lines.map(({ start, end }, i) => (
        <g key={i} className="network-link"><line x1={start.x} y1={start.y} x2={end.x} y2={end.y} markerEnd={tip} /></g>
      ))}
      {lines.map(({ label, words }, i) => <text key={i} className="network-weight" x={words.x} y={words.y} textAnchor="middle">{label}</text>)}
      {nodes.map((n) => (
        <g key={n.label}>
          <circle cx={round(n.x)} cy={round(n.y)} r={RADIUS} />
          <text className="network-value" x={round(n.x)} y={round(n.y)} textAnchor="middle" dominantBaseline="central">{n.value}</text>
          <text x={round(n.x)} y={round(n.y + RADIUS + 17)} textAnchor="middle">{n.label}</text>
        </g>
      ))}
    </svg>
  );
}

const round = (n: number) => Math.round(n * 10) / 10;
