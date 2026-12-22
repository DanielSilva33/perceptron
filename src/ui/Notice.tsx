import type { ReactNode } from "react";
import { Card } from "./Card";
import "./Notice.css";

/** Something he should know while he goes on using the page. A screen reader says it when it appears. */
export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card as="div" tone="warn" className="notice" role="alert">
      <strong>{title}</strong>
      <p>{children}</p>
    </Card>
  );
}
