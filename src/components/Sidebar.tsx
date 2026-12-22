// Ported from harnaissance (MIT), web/src/Sidebar.tsx, by way of ultron/web; changed: this site's pages, stages in place of
// projects, with their state, no footer, a menu on a phone. Licence: THIRD_PARTY/harnaissance/LICENSE.
import { useRef, useState, type MouseEvent } from "react";
import type { Stage } from "@/content";
import { stageProgress, useProgress } from "@/lib/progress";
import { href, type Route } from "@/lib/router";
import { text } from "@/text";
import { cx } from "@/ui";
import { StageStatusIcon } from "./StageStatus";
import "./Sidebar.css";

const NAV = [
  { key: "roadmap", icon: "M3.5 3.5h6a2.25 2.25 0 0 1 0 4.5h-3a2.25 2.25 0 0 0 0 4.5h6" },
  { key: "library", icon: "M2.5 2.5h3v11h-3zM5.5 2.5h3v11h-3zM9.8 3.3l2.3-.6 2.4 10.3-2.3.6z" },
  { key: "glossary", icon: "M8 4C6.5 3 4.7 2.7 2.5 2.7v9.6c2.2 0 4 .3 5.5 1.3 1.5-1 3.3-1.3 5.5-1.3V2.7C11.3 2.7 9.5 3 8 4zM8 4v9.6" },
] as const;

/** The pages, then the stages with the state of each. On a phone, a bar with the page's name and a menu. */
export function Sidebar({ route, page, stages }: { route: Route; page: string; stages: readonly Stage[] }) {
  const { state } = useProgress();
  const at = JSON.stringify(route);
  // Open for one page only, so any navigation closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === at;
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpenAt(null);
  // Closing hides the link tapped. A new page takes the focus (Shell); on the page already open, the button does.
  const onLink = (e: MouseEvent) => {
    const link = (e.target as Element).closest("a");
    if (!link) return;
    close();
    if (open && link.getAttribute("aria-current") === "page") toggle.current?.focus();
  };

  return (
    <aside
      className="ds side"
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        close();
        toggle.current?.focus();
      }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && close()}
    >
      <div className="side-bar">
        <a className="brand" href={href.roadmap} aria-label={text.brandHome}>{text.brand}</a>
        <span className="side-page">{page}</span>
        <button ref={toggle} type="button" className="side-toggle" aria-expanded={open} aria-controls="side-body" onClick={() => setOpenAt(open ? null : at)}>
          {open ? text.menu.close : text.menu.open}
        </button>
      </div>
      <div id="side-body" className="side-body" onClick={onLink}>
        <nav className="side-band" aria-label={text.nav.primary}>
          {NAV.map((n) => {
            const on = route.name === n.key;
            return (
              <a key={n.key} href={href[n.key]} className={cx("side-item", on && "on")} aria-current={on ? "page" : undefined}>
                <svg className="side-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={n.icon} /></svg>
                <span>{text.nav[n.key]}</span>
              </a>
            );
          })}
        </nav>
        <nav className="side-band side-stages" aria-labelledby="side-stages">
          <div className="side-section-head" id="side-stages">{text.nav.stages}</div>
          {stages.length === 0 && <p className="side-empty">{text.nav.noStages}</p>}
          {stages.map((s) => {
            const on = route.name === "stage" && route.id === s.id;
            return (
              <a key={s.id} href={href.stage(s.id)} className={cx("side-item", on && "on")} aria-current={on ? "page" : undefined}>
                <i className="side-avatar">{s.number}</i>
                <span>{s.title}</span>{" "}
                <StageStatusIcon state={stageProgress(s, state).state} />
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
