// From ultron/web, src/components/Shell.tsx; changed: names the tab, and a new page starts at its top with the focus on it.
import { useEffect, useRef, type ReactNode } from "react";
import type { Stage } from "@/content";
import type { Route } from "@/lib/router";
import { text } from "@/text";
import { Sidebar } from "./Sidebar";

export function Shell({ route, page, stages, children }: { route: Route; page: string; stages: readonly Stage[]; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const at = JSON.stringify(route);
  const shown = useRef(at);

  useEffect(() => {
    document.title = `${page} · ${text.brand}`;
  }, [page]);

  // The browser does neither for a hash it finds no element for. Not on the first page: a fresh load keeps its own focus.
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [at]);

  return (
    <div className="app">
      <a className="skip-link" href="#main-content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>{text.skipToContent}</a>
      <Sidebar route={route} page={page} stages={stages} />
      <main ref={main} id="main-content" tabIndex={-1} className="main">{children}</main>
    </div>
  );
}
