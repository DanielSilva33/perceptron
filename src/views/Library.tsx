import { Page } from "@/components/Page";
import { text } from "@/text";
import { EmptyState } from "@/ui";

export function Library() {
  return (
    <Page title={text.nav.library} lead={text.library.lead}>
      <EmptyState title={text.library.empty.title}><p>{text.library.empty.body}</p></EmptyState>
    </Page>
  );
}
