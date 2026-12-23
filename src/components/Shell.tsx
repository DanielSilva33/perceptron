// From ultron/web, src/components/Shell.tsx; changed: names the tab, a new page starts at its top with the focus on it,
// a page that breaks leaves the menu up, and a problem with the saved progress is told on every page.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import type { Stage } from "@/content";
import type { Route } from "@/lib/router";
import { useProgress } from "@/lib/progress";
import { text } from "@/text";
import { Notice } from "@/ui";
import { ErrorBoundary } from "./ErrorBoundary";
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";

export function Shell({ route, page, stages, children }: { route: Route; page: string; stages: readonly Stage[]; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const at = JSON.stringify(route);
  const shown = useRef(at);
  const { problem } = useProgress();

  useEffect(() => {
    document.title = `${page} · ${text.brand}`;
  }, [page]);

  // The browser does neither for a hash it finds no element for. Not on the first page: a fresh load keeps its own focus.
  // Before the effects of the page, so one that opens at a lesson then goes there.
  useLayoutEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [at]);

  return (
    <div className="app">
      <a className="skip-link" href="#main-content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>{text.skipToContent}</a>
      <Sidebar route={route} page={page} stages={stages} />
      <main ref={main} id="main-content" tabIndex={-1} className="main">
        {problem && <Notice title={text.progress.problems[problem].title}>{text.progress.problems[problem].body}</Notice>}
        {/* Keyed: a new address gets a new page, even after one that broke. A stage is one page at all its addresses: going
            from one part to another keeps the answers he opened. */}
        <ErrorBoundary key={route.name === "stage" ? `stage ${route.id}` : at}>{children}</ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
