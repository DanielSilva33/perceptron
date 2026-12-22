import { Page } from "@/components/Page";
import type { Stage } from "@/content";
import { href } from "@/lib/router";
import { text } from "@/text";
import { ButtonLink, EmptyState } from "@/ui";

/** One stage, or the way back when the address names none. */
export function StagePage({ stage }: { stage: Stage | undefined }) {
  const back = <ButtonLink href={href.roadmap}>{text.backToRoadmap}</ButtonLink>;
  if (!stage) {
    return (
      <Page title={text.stage.missing.title}>
        <EmptyState title={text.stage.missing.heading} action={back}><p>{text.stage.missing.body}</p></EmptyState>
      </Page>
    );
  }
  return (
    <Page title={stage.title}>
      <EmptyState title={text.stage.empty.title} action={back}><p>{text.stage.empty.body}</p></EmptyState>
    </Page>
  );
}
