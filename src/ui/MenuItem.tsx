// Ported from harnaissance (MIT), web/src/Sidebar.tsx; changed: a part of its own, with an icon or a number. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ReactNode } from "react";
import "./Control.css";
import "./MenuItem.css";

/** A page in the menu. `icon` is a path in a 16 by 16 box; `current` marks the page he is on; `end` is what comes after the name. */
export function MenuItem({ href, current, icon, number, end, children }: { href: string; current: boolean; icon?: string; number?: number; end?: ReactNode; children: ReactNode }) {
  return (
    <a className="control menu-item" href={href} aria-current={current ? "page" : undefined}>
      {icon && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={icon} /></svg>}
      {number !== undefined && <i className="menu-number">{number}</i>}
      <span>{children}</span>{end && <>{" "}{end}</>}
    </a>
  );
}
