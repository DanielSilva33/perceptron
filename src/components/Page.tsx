import type { ReactNode } from "react";
import { cx } from "@/ui";
import "./Page.css";

/** The frame of every page: one h1, a line under it, then the content, in the middle of the space there is. `wide` is for
 * a page with a list; `aside` goes at the right of the content, only where both fit whole. */
export function Page({ title, lead, wide, aside, children }: { title: string; lead?: string; wide?: boolean; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="ds page">
      <div className={cx("page-frame", wide && "page-wide")}>
        {/* First, so the keyboard gets to it before the whole content. */}
        {aside && <div className="page-aside">{aside}</div>}
        <div className="page-column">
          <header className="page-head">
            <h1>{title}</h1>
            {lead && <p className="page-lead">{lead}</p>}
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
