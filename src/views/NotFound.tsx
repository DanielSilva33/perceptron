import { Page } from "@/components/Page";
import { href } from "@/lib/router";
import { text } from "@/text";
import { ButtonLink, EmptyState } from "@/ui";

export function NotFound({ path }: { path: string }) {
  return (
    <Page title={text.notFound.title}>
      <EmptyState title={text.notFound.heading} action={<ButtonLink href={href.roadmap}>{text.backToRoadmap}</ButtonLink>}>
        <code>{path}</code>
      </EmptyState>
    </Page>
  );
}
