import { useEffect, useRef } from "react";
import { Page } from "@/components/Page";
import { plain, Prose } from "@/components/Prose";
import type { Id, Term } from "@/content";
import { findTerms } from "@/lib/glossary";
import { pagingQuery, readPaging } from "@/lib/pages";
import { setQuery, useQuery, useSamePageVisits } from "@/lib/router";
import { text } from "@/text";
import { Button, Card, EmptyState, Pages, TextField } from "@/ui";
import "./Glossary.css";

const t = text.glossary;
const termId = (id: Id) => `term-${id}`;

/** The terms, one sentence each, and a search and pages that live in the address. Opens at the term a lesson links to. */
export function Glossary({ terms, term }: { terms: readonly Term[]; term?: Id }) {
  const query = useQuery();
  const search = query.get("q") ?? "";
  const field = useRef<HTMLInputElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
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
  // A search starts at its first page, at the address of a term too.
  const paging = readPaging(query, shown.length, search ? -1 : shown.findIndex((one) => one.id === term));
  const find = (q: string) => setQuery({ q, page: "" });
  const clear = () => {
    find("");
    field.current?.focus();
  };
  return (
    <Page title={text.nav.glossary} lead={t.lead}>
      <div className="glossary">
        <TextField ref={field} type="search" label={t.search} placeholder={t.example} value={search} onChange={(e) => find(e.target.value)} />
        <p ref={count} tabIndex={-1} className="glossary-count pages-top" role="status">{t.count(shown.length, terms.length, paging)}</p>
        {shown.length > 0 ? (
          <dl>
            {shown.slice(paging.from, paging.to).map((one) => (
              <Card as="div" key={one.id} className="term" id={termId(one.id)} tabIndex={-1} tone={one.id === term ? "accent" : undefined}>
                <dt>{one.term}</dt>
                <dd><Prose>{one.definition}</Prose></dd>
              </Card>
            ))}
          </dl>
        ) : (
          <EmptyState title={t.none.title(search.trim())} action={<Button onClick={clear}>{t.none.clear}</Button>}><p>{t.none.body}</p></EmptyState>
        )}
        <Pages paging={paging} top={count} onChange={(page, size) => setQuery(pagingQuery(page, size))} />
      </div>
    </Page>
  );
}
