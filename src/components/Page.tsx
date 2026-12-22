import type { ReactNode } from "react";
import "./Page.css";

/** The frame of every page: one h1, a line under it, then the content. */
export function Page({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="ds">
      <header className="page-head">
        <h1>{title}</h1>
        {lead && <p className="page-lead">{lead}</p>}
      </header>
      {children}
    </div>
  );
}
