import type { ReactNode } from "react";
import { cx } from "./cx";
import "./Pill.css";

const ICONS = {
  empty: <circle cx="6" cy="6" r="4.5" />,
  half: <><circle cx="6" cy="6" r="4.5" /><path className="pill-solid" d="M6 1.5a4.5 4.5 0 0 1 0 9z" /></>,
  check: <path d="M2 6.5l2.8 2.8L10 3.5" />,
} as const;

/** A short fact about the thing beside it. It is read, not pressed. */
export function Pill({ tone, icon, children }: { tone?: "accent" | "ok"; icon?: keyof typeof ICONS; children: ReactNode }) {
  return (
    <span className={cx("pill", tone && `pill-${tone}`)}>
      {icon && <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">{ICONS[icon]}</svg>}
      {children}
    </span>
  );
}
