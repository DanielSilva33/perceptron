import { useRef, useState } from "react";
import { ContentCard } from "@/components/ContentCard";
import { Page } from "@/components/Page";
import type { Stage } from "@/content";
import { choices, entries, filter, FILTERS, NO_FILTERS, readFilters, wayOut, type Filter, type Filters } from "@/lib/library";
import { pagingQuery, readPaging } from "@/lib/pages";
import { useProgress } from "@/lib/progress";
import { setQuery, useQuery } from "@/lib/router";
import { text } from "@/text";
import { Button, EmptyState, Pages, Select } from "@/ui";
import "./Library.css";

const t = text.library;

/** Every curated item, and the filters and pages, which live in the address: a load, a bookmark or the way back keeps them. */
export function Library({ stages }: { stages: readonly Stage[] }) {
  const query = useQuery();
  const filters = readFilters(query, stages);
  const { state } = useProgress();
  const count = useRef<HTMLParagraphElement>(null);

  // The list is made when the filters change, not when he marks an item: with "to do" on, the card he just marked would
  // go from under his hand, and with it the way to undo a wrong mark.
  const at = JSON.stringify(filters);
  const [made, setMade] = useState({ at, done: state.done.item });
  if (made.at !== at) setMade({ at, done: state.done.item });

  const all = entries(stages);
  if (all.length === 0) {
    return (
      <Page wide title={text.nav.library} lead={t.lead}>
        <EmptyState title={t.empty.title}><p>{t.empty.body}</p></EmptyState>
      </Page>
    );
  }

  const values = choices(stages);
  const name = (f: Filter, value: string) => {
    if (f !== "stage") return (t.values[f] as Record<string, string>)[value] ?? value;
    const s = stages.find((one) => one.id === value);
    return s ? text.stage.numbered(s.number, s.title) : value;
  };
  // Another list starts at its first page.
  const choose = (next: Filters) => setQuery({ ...next, page: "" });
  // A button that takes a filter off goes away with it, so the focus goes to what changed.
  const take = (next: Filters) => {
    choose(next);
    count.current?.focus();
  };
  const shown = filter(all, filters, made.done);
  const paging = readPaging(query, shown.length);
  const out = shown.length === 0 ? wayOut(all, filters, made.done) : [];
  return (
    <Page wide title={text.nav.library} lead={t.lead}>
      <div className="library">
        <div className="library-filters" role="group" aria-label={t.filters}>
          {FILTERS.map((f) => (
            <Select
              key={f}
              label={t.labels[f]}
              all={t.all[f]}
              options={values[f].map((value) => ({ value, label: name(f, value) }))}
              value={filters[f]}
              onChange={(value) => choose({ ...filters, [f]: value })}
            />
          ))}
        </div>
        <div className="library-count">
          <p ref={count} tabIndex={-1} className="pages-top" role="status">{t.count(shown.length, all.length, paging)}</p>
          <Button disabled={FILTERS.every((f) => filters[f] === "")} onClick={() => take(NO_FILTERS)}>{t.clear}</Button>
        </div>
        {shown.length > 0 ? (
          <ul className="library-list">{shown.slice(paging.from, paging.to).map(({ stage, item }) => <ContentCard key={item.id} item={item} from={stage} />)}</ul>
        ) : (
          <EmptyState
            title={t.none.title}
            action={out.length > 0 && (
              <div className="library-out">
                {out.map(({ off, count: n }) => <Button key={off} onClick={() => take({ ...filters, [off]: "" })}>{t.none.takeOff(t.labels[off], name(off, filters[off]), n)}</Button>)}
              </div>
            )}
          >
            <p>{out.length > 0 ? t.none.one : t.none.many}</p>
          </EmptyState>
        )}
        <Pages paging={paging} top={count} onChange={(page, size) => setQuery(pagingQuery(page, size))} />
      </div>
    </Page>
  );
}
