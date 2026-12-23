import { useId, type ComponentProps, type ReactNode } from "react";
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

/** A field with its name above it. The name is beside the field and not around it: a choice's options are not its name. */
function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

/** One choice among a few. With `all`, or none: it is the option for none, and its value is "". */
export function Select({ label, all, options, value, onChange, disabled }: {
  label: string;
  all?: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <span className="select">
        <select id={id} className="control" value={value} data-set={(all !== undefined && value !== "") || undefined} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          {all !== undefined && <option value="">{all}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" /></svg>
      </span>
    </Field>
  );
}

/** One line of text, with its name above it. */
export function TextField({ label, className, ...rest }: ComponentProps<"input"> & { label: string }) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <input id={id} type="text" className={cx("control text-field", className)} {...rest} />
    </Field>
  );
}

/** Free text. The page gives it its name, by `aria-labelledby` or `aria-label`. */
export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cx("control text-area", className)} {...rest} />;
}
