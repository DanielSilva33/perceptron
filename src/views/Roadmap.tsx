import { Page } from "@/components/Page";
import { text } from "@/text";
import { EmptyState } from "@/ui";

export function Roadmap() {
  return (
    <Page title={text.nav.roadmap} lead={text.roadmap.lead}>
      <EmptyState title={text.roadmap.empty.title}><p>{text.roadmap.empty.body}</p></EmptyState>
    </Page>
  );
}
