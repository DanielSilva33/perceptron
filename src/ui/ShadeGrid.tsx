import { cx } from "./cx";
import "./Drawing.css";
import "./ShadeGrid.css";

export interface GridRow {
  label: string;
  /** Null: no value can be there. */
  cells: readonly { value: number | null; text: string }[];
}

/** The strongest shade. The text on it keeps its contrast: drawings.test.tsx measures it with the tokens. */
export const STRONGEST = 0.5;

/** Weights as shades, the number in each cell, full at `most`. A screen reader gets a table with the same numbers. */
export function ShadeGrid({ corner, columns, rows, most }: { corner: string; columns: readonly string[]; rows: readonly GridRow[]; most: number }) {
  return (
    <div className={cx("drawing", "shade-grid")}>
      <table>
        <thead><tr>{[corner, ...columns].map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row">{row.label}</th>
              {row.cells.map(({ value, text }, j) => (
                <td key={j} data-sign={value === null ? "none" : value < 0 ? "minus" : "plus"}>
                  {value !== null && <svg aria-hidden="true"><rect width="100%" height="100%" fillOpacity={(Math.abs(value) / most) * STRONGEST} /></svg>}
                  <span>{text}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
