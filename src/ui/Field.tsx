import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import "./Control.css";
import "./Field.css";

/** Something that is done or not, and can be undone. `name` says it out of context: a page has many of them. */
export function Check({ checked, onChange, name, disabled, children }: { checked: boolean; onChange: (checked: boolean) => void; name: string; disabled?: boolean; children: ReactNode }) {
  return (
    <label className="control check">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={name} />
      <span>{children}</span>
    </label>
  );
}

/** One choice among a few, or none: `all` is the option for none, and its value is "". */
export function Select({ label, all, options, value, onChange, disabled }: {
  label: string;
  all: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="select">
        <select className="control" value={value} data-set={value !== "" || undefined} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          <option value="">{all}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" /></svg>
      </span>
    </label>
  );
}

/** One line of text, with its name above it. */
export function TextField({ label, className, ...rest }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input type="text" className={cx("control text-field", className)} {...rest} />
    </label>
  );
}

/** Free text. The page gives it its name, by `aria-labelledby` or `aria-label`. */
export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cx("control text-area", className)} {...rest} />;
}
