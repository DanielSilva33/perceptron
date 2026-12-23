import { useEffect, useRef, type RefObject } from "react";
import { pageNumbers, SIZES, type Paging } from "@/lib/pages";
import { text } from "@/text";
import { Button } from "./Button";
import { Select } from "./Field";
import "./Pages.css";

const t = text.pages;

/** The pages of a long list, under it: at its left how many entries one has, at its right the one before, the next and
 * each by its number. Nothing when the list fits in the smallest page. `top` is the line over the list that says what shows, with `tabIndex={-1}` and
 * the class `pages-top`: a new page takes him there. */
export function Pages({ paging: { page, pages, size, from, total }, top, onChange }: { paging: Paging; top: RefObject<HTMLElement | null>; onChange: (page: number, size: number) => void }) {
  const nav = useRef<HTMLElement>(null);
  // Another size moves the end of the list, and with it the choice he has his hand on.
  useEffect(() => {
    if (nav.current?.contains(document.activeElement)) nav.current.scrollIntoView({ block: "nearest" });
  }, [size]);

  if (total <= SIZES[0]) return null;
  const go = (to: number) => {
    onChange(to, size);
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "nearest" });
  };
  return (
    <nav ref={nav} className="pages" aria-label={t.name}>
      <div className="pages-size">
        {/* The first entry he sees stays on the page. */}
        <Select label={t.size} options={SIZES.map((s) => ({ value: String(s), label: String(s) }))} value={String(size)} onChange={(s) => onChange(Math.floor(from / Number(s)) + 1, Number(s))} />
      </div>
      <div className="pages-go">
        <div className="pages-steps">
          <Button disabled={page === 1} onClick={() => go(page - 1)}>{t.previous}</Button>
          <Button disabled={page === pages} onClick={() => go(page + 1)}>{t.next}</Button>
        </div>
        <ol className="pages-numbers">
          {pageNumbers(page, pages).map((n, i) => (
            <li key={n ?? -i} aria-hidden={n === null || undefined}>
              {n === null ? t.gap : <Button aria-label={t.number(n)} aria-current={n === page ? "page" : undefined} onClick={() => go(n)}>{n}</Button>}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
