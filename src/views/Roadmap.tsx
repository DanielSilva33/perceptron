import { Page } from "@/components/Page";
import type { Stage } from "@/content";
import { href } from "@/lib/router";
import { text } from "@/text";
import { Card, EmptyState } from "@/ui";
import "./Roadmap.css";

/** The stages in order; the empty state only while there are none. */
export function Roadmap({ stages }: { stages: readonly Stage[] }) {
  return (
    <Page title={text.nav.roadmap} lead={text.roadmap.lead}>
      {stages.length === 0 ? (
        <EmptyState title={text.roadmap.empty.title}><p>{text.roadmap.empty.body}</p></EmptyState>
      ) : (
        <ol className="roadmap-list">
          {stages.map((s) => (
            <li key={s.id}>
              <Card>
                <a href={href.stage(s.id)}>{s.number}. {s.title}</a>
                <p className="muted">{s.question}</p>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </Page>
  );
}
