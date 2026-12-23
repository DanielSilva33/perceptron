import { useId } from "react";
import { cx } from "./cx";
import "./Drawing.css";
import "./Bars.css";

export interface BarGroup {
  title: string;
  /** The amount of a bar as long as the drawing. */
  most: number;
  bars: readonly { label: string; value: number; text: string }[];
}

/** Amounts side by side, from zero, each group with its own full length. A screen reader gets a list with the same numbers. */
export function Bars({ groups }: { groups: readonly BarGroup[] }) {
  const id = useId();
  return (
    <div className={cx("drawing", "bars")}>
      {groups.map(({ title, most, bars }, i) => (
        <div key={i}>
          <p className="bars-title" id={`${id}-${i}`}>{title}</p>
          <ul className="bars-list" aria-labelledby={`${id}-${i}`}>
            {bars.map((b, j) => (
              <li key={j} className="bars-row">
                <span className="bars-name">{b.label}</span> <span className="bars-value">{b.text}</span>
                <svg className="bars-bar" aria-hidden="true">
                  <rect width={`${(b.value / most) * 100}%`} height="100%" />
                  <line x1="1" x2="1" y1="0" y2="100%" />
                </svg>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
