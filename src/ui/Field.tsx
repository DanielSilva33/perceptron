import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import "./Field.css";

/** Something that is done or not, and can be undone. `name` says it out of context: a page has many of them. */
export function Check({ checked, onChange, name, children }: { checked: boolean; onChange: (checked: boolean) => void; name: string; children: ReactNode }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={name} />
      <span>{children}</span>
    </label>
  );
}

/** Free text. The page gives it its name, by `aria-labelledby` or `aria-label`. */
export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cx("text-area", className)} {...rest} />;
}
