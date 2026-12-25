import type { ReactNode } from "react";
import { cx } from "./cx";
import "./Pill.css";

const ICONS = {
  empty: <circle cx="6" cy="6" r="4.5" />,
  half: <><circle cx="6" cy="6" r="4.5" /><path className="state-solid" d="M6 1.5a4.5 4.5 0 0 1 0 9z" /></>,
  full: <circle className="state-solid" cx="6" cy="6" r="5" />,
  check: <path d="M2 6.5l2.8 2.8L10 3.5" />,
  new: <path className="state-solid" d="M6 0l1.6 4.4L12 6 7.6 7.6 6 12 4.4 7.6 0 6l4.4-1.6z" />,
} as const;

/** The shape of a state, in the colour of its tone. It says nothing by itself: the words go beside it. */
export function StateIcon({ icon, tone }: { icon: keyof typeof ICONS; tone?: "accent" | "ok" }) {
  return <svg className={cx("state-icon", tone && `state-icon-${tone}`)} viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">{ICONS[icon]}</svg>;
}

/** A short fact about the thing beside it. It is read, not pressed. */
export function Pill({ tone, icon, children }: { tone?: "accent" | "ok" | "new"; icon?: keyof typeof ICONS; children: ReactNode }) {
  return (
    <span className={cx("pill", tone && `pill-${tone}`)}>
      {icon && <StateIcon icon={icon} tone={tone === "new" ? undefined : tone} />}
      {children}
    </span>
  );
}
