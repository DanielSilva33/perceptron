import { Fragment, useRef, type ReactNode } from "react";
import { Page } from "@/components/Page";
import { readPaging } from "@/lib/pages";
import { Bars, Button, ButtonLink, Card, CardLink, Check, MenuItem, Network, Pages, Pill, Select, ShadeGrid, TextArea, TextField } from "@/ui";
import { DRAWN, words } from "./sample";
import "./Parts.css";

const STATES = ["rest", "hover", "focus", "on", "disabled"] as const;
type State = (typeof STATES)[number];
const w = words.sample;
const nothing = () => {};
const ICON = "M3.5 3.5h9v9h-9z";

/** Every shared part in every state it has. Hover and focus are the browser's own: scripts/parts.mjs turns them on.
 * A card that is no link takes the focus when an address opens the page at it. */
const PARTS: Record<Exclude<keyof typeof words.parts, "pages" | "bars" | "grid" | "network">, { has: readonly State[]; draw: (on: boolean, disabled: boolean) => ReactNode }> = {
  button: { has: ["rest", "hover", "focus", "disabled"], draw: (_, disabled) => <Button disabled={disabled}>{w}</Button> },
  link: { has: ["rest", "hover", "focus"], draw: () => <ButtonLink href="#">{w}</ButtonLink> },
  check: { has: STATES, draw: (on, disabled) => <Check name={w} checked={on} disabled={disabled} onChange={nothing}>{w}</Check> },
  select: { has: STATES, draw: (on, disabled) => <Select label={w} all={w} options={[{ value: "a", label: w }]} value={on ? "a" : ""} disabled={disabled} onChange={nothing} /> },
  field: { has: ["rest", "hover", "focus", "disabled"], draw: (_, disabled) => <TextField label={w} placeholder={w} disabled={disabled} /> },
  area: { has: ["rest", "hover", "focus", "disabled"], draw: (_, disabled) => <TextArea aria-label={w} placeholder={w} disabled={disabled} /> },
  menu: { has: ["rest", "hover", "focus", "on"], draw: (on) => <MenuItem href="#" current={on} icon={ICON}>{w}</MenuItem> },
  menuDone: { has: ["rest", "hover", "focus", "on"], draw: (on) => <MenuItem href="#" current={on && "location"} done={on}>{w}</MenuItem> },
  cardLink: { has: ["rest", "hover", "focus", "on"], draw: (on) => <CardLink href="#" tone={on ? "accent" : undefined}>{w}</CardLink> },
  card: { has: ["rest", "focus", "on"], draw: (on) => <Card tabIndex={-1} tone={on ? "accent" : undefined}>{w}</Card> },
  pill: { has: ["rest", "on"], draw: (on) => <Pill tone={on ? "accent" : undefined}>{w}</Pill> },
  pillNew: { has: ["rest"], draw: () => <Pill tone="new">{w}</Pill> },
};

export function Parts() {
  const top = useRef<HTMLElement>(null);
  return (
    <Page wide title={words.title}>
      <div className="parts">
        <span />
        {STATES.map((s) => <span key={s} className="parts-head">{words.states[s]}</span>)}
        {(Object.keys(PARTS) as (keyof typeof PARTS)[]).map((part) => (
          <Fragment key={part}>
            <span className="parts-head">{words.parts[part]}</span>
            {STATES.map((s) => (
              <div key={s} data-part={part} data-state={s}>
                {PARTS[part].has.includes(s) ? PARTS[part].draw(s === "on", s === "disabled") : <span className="muted">{words.none}</span>}
              </div>
            ))}
          </Fragment>
        ))}
        {/* Made of the parts above, so it has no states of its own; it is measured with them. */}
        <span className="parts-head">{words.parts.pages}</span>
        <div className="parts-row"><Pages paging={readPaging(new URLSearchParams("page=7&size=10"), 132)} top={top} onChange={nothing} /></div>
        {/* What a lesson draws: nothing to press, so no states. */}
        <span className="parts-head">{words.parts.bars}</span>
        <div className="parts-row"><Bars groups={DRAWN.bars} /></div>
        <span className="parts-head">{words.parts.grid}</span>
        <div className="parts-row"><ShadeGrid {...DRAWN.grid} /></div>
        <span className="parts-head">{words.parts.network}</span>
        <div className="parts-row"><Network {...DRAWN.network} /></div>
      </div>
    </Page>
  );
}
