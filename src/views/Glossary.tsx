import { Page } from "@/components/Page";
import { text } from "@/text";
import { EmptyState } from "@/ui";

export function Glossary() {
  return (
    <Page title={text.nav.glossary} lead={text.glossary.lead}>
      <EmptyState title={text.glossary.empty.title}><p>{text.glossary.empty.body}</p></EmptyState>
    </Page>
  );
}
