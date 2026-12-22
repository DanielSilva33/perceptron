// Ported from harnaissance (MIT), web/src/ui/Empty.tsx; changed: only the whole-page state, built on Card. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ReactNode } from "react";
import { Card } from "./Card";
import "./Empty.css";

/** A page with nothing on it yet: what it is for, and the way out. */
export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card className="empty-state">
      <h2>{title}</h2>
      {children}
      {action}
    </Card>
  );
}
