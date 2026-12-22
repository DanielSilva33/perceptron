import { useEffect, useRef } from "react";
import { Page } from "@/components/Page";
import { plain, Prose } from "@/components/Prose";
import type { Id, Term } from "@/content";
import { findTerms } from "@/lib/glossary";
import { setQuery, useQuery, useSamePageVisits } from "@/lib/router";
import { text } from "@/text";
import { Button, Card, EmptyState, TextField } from "@/ui";
import "./Glossary.css";

const t = text.glossary;
const termId = (id: Id) => `term-${id}`;

/** The terms, one sentence each, and a search that lives in the address. Opens at the term a lesson links to. */
export function Glossary({ terms, term }: { terms: readonly Term[]; term?: Id }) {
  const search = useQuery().get("q") ?? "";
  const field = useRef<HTMLInputElement>(null);
  // A term's link in the list may be to the term already in the address, after a search or a scroll away from it.
  const visits = useSamePageVisits();
  useEffect(() => {
    const at = term && document.getElementById(termId(term));
    if (!at) return;
    at.scrollIntoView();
    at.focus({ preventScroll: true });
  }, [term, visits]);

  if (terms.length === 0) {
    return (
      <Page title={text.nav.glossary} lead={t.lead}>
        <EmptyState title={t.empty.title}><p>{t.empty.body}</p></EmptyState>
      </Page>
    );
  }
  const shown = findTerms(terms, search, (one) => plain(one.definition));
  const clear = () => {
    setQuery({ q: "" });
    field.current?.focus();
  };
  return (
    <Page title={text.nav.glossary} lead={t.lead}>
      <div className="glossary">
        <TextField ref={field} type="search" label={t.search} placeholder={t.example} value={search} onChange={(e) => setQuery({ q: e.target.value })} />
        <p className="glossary-count" role="status">{t.count(shown.length, terms.length)}</p>
        {shown.length > 0 ? (
          <dl>
            {shown.map((one) => (
              <Card as="div" key={one.id} className="term" id={termId(one.id)} tabIndex={-1} tone={one.id === term ? "accent" : undefined}>
                <dt>{one.term}</dt>
                <dd><Prose>{one.definition}</Prose></dd>
              </Card>
            ))}
          </dl>
        ) : (
          <EmptyState title={t.none.title(search.trim())} action={<Button onClick={clear}>{t.none.clear}</Button>}><p>{t.none.body}</p></EmptyState>
        )}
      </div>
    </Page>
  );
}
