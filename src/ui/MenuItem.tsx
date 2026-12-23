import type { ReactNode } from "react";
import { StateIcon } from "./Pill";
import "./Control.css";
import "./MenuItem.css";

type Props = { href: string; current: boolean | "location"; icon?: string; number?: number; done?: boolean; end?: ReactNode; children: ReactNode };

/** A page in a menu, or a part of the page. `icon` is a path in a 16 by 16 box; `done` puts a round mark, filled or not,
 * and the words for it go in the name; `current` marks the page he is on, or with "location" the part of it; `end` is what
 * comes after the name. */
export function MenuItem({ href, current, icon, number, done, end, children }: Props) {
  return (
    <a className="control menu-item" href={href} aria-current={current === true ? "page" : current || undefined}>
      {icon && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={icon} /></svg>}
      {number !== undefined && <i className="menu-number">{number}</i>}
      {done !== undefined && <i className="menu-mark"><StateIcon icon={done ? "full" : "empty"} tone={done ? "accent" : undefined} /></i>}
      <span>{children}</span>{end && <>{" "}{end}</>}
    </a>
  );
}
