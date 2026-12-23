import { useId } from "react";
import type { Block, Point } from "@/content";
import { cx } from "@/ui";
import "@/ui/Drawing.css";
import "./Plot.css";

type PlotBlock = Extract<Block, { kind: "plot" }>;

const WIDE = 420;
const HIGH = 260;
/** Room around the drawing for the labels. */
const EDGE = 30;

/** Arrows, lines and points on two axes, fitted to what they hold. The origin is always in it. */
export function Plot({ plot: { caption, description, x, y, sameScale, lines, arrows, points } }: { plot: PlotBlock }) {
  const head = useId();
  const all: Point[] = [[0, 0], ...lines.flatMap((l) => l.points), ...arrows.flatMap((a) => [a.from, a.to]), ...points.flatMap((p): Point[] => [p.at, [p.at[0], p.expected ?? p.at[1]]])];
  const [left, right] = range(all.map((p) => p[0]));
  const [low, high] = range(all.map((p) => p[1]));
  const fitX = (WIDE - 2 * EDGE) / (right - left);
  const fitY = (HIGH - 2 * EDGE) / (high - low);
  const scaleX = sameScale ? Math.min(fitX, fitY) : fitX;
  const scaleY = sameScale ? scaleX : fitY;
  // In the middle, when one scale for both axes leaves room on a side.
  const startX = (WIDE - (right - left) * scaleX) / 2;
  const startY = (HIGH + (high - low) * scaleY) / 2;
  const at = ([px, py]: Point) => ({ x: round(startX + (px - left) * scaleX), y: round(startY - (py - low) * scaleY) });
  const zero = at([0, 0]);
  const tip = `url(#${head})`;
  return (
    <figure className="block">
      <figcaption>{caption}</figcaption>
      <svg className={cx("drawing", "drawing-svg", "plot")} viewBox={`0 0 ${WIDE} ${HIGH}`} role="img" aria-label={description}>
        <defs>
          <marker id={head} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path className="plot-head" d="M0 0 8 4 0 8z" />
          </marker>
        </defs>
        <line className="plot-axis" x1={EDGE / 2} x2={WIDE - EDGE / 2} y1={zero.y} y2={zero.y} />
        <line className="plot-axis" x1={zero.x} x2={zero.x} y1={EDGE / 2} y2={HIGH - EDGE / 2} />
        <text className="plot-name" x={WIDE - 8} y={zero.y + 16} textAnchor="end">{x}</text>
        <text className="plot-name" x={zero.x + 6} y={16}>{y}</text>
        {lines.map(({ label, points }, i) => {
          const last = points[points.length - 1] ?? [0, 0];
          const end = at(last);
          // A line that ends flat would run through its own name, so the name goes above it.
          const flat = points.length > 1 && points[points.length - 2]?.[1] === last[1];
          return (
            <g key={i} className={cx("plot-line", i > 0 && "plot-second")}>
              <polyline points={points.map(at).map((p) => `${p.x},${p.y}`).join(" ")} />
              <text x={end.x + (end.x > WIDE / 2 ? -10 : 10)} y={end.y + (flat ? -6 : 4)} textAnchor={end.x > WIDE / 2 ? "end" : "start"}>{label}</text>
            </g>
          );
        })}
        {arrows.map(({ label, from, to }, i) => {
          const [a, b] = [at(from), at(to)];
          const back = b.x < a.x;
          return (
            <g key={i} className="plot-arrow">
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} markerEnd={tip} />
              <text x={b.x + (back ? -6 : 6)} y={b.y + (back && b.y > a.y ? 12 : -5)} textAnchor={back ? "end" : "start"}>{label}</text>
            </g>
          );
        })}
        {points.map(({ label, at: [px, py], expected }, i) => {
          const p = at([px, py]);
          return (
            <g key={i} className="plot-point">
              {expected !== null && <line x1={p.x} y1={p.y} x2={p.x} y2={at([px, expected]).y} />}
              <circle cx={p.x} cy={p.y} r="5" />
              <text x={p.x - 9} y={p.y - 6} textAnchor="end">{label}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

const round = (n: number) => Math.round(n * 10) / 10;
/** From the least to the most, never empty. */
function range(values: number[]): [number, number] {
  const least = Math.min(...values);
  const most = Math.max(...values);
  return least === most ? [least, least + 1] : [least, most];
}
