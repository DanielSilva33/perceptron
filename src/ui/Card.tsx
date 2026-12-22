// Ported from harnaissance (MIT), web/src/ui/Card.tsx; changed: no metrics, tones, a card that is a link. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ComponentProps, HTMLAttributes } from "react";
import { cx } from "./cx";
import "./Card.css";

/** `quiet` has no surface; `accent` is the one to look at first; `now` is where he is; `ok` is done; `warn` is a problem. */
type CardTone = "quiet" | "accent" | "now" | "ok" | "warn";

/** A section of a page on its own surface. Renders a `<section>` unless `as` says otherwise. */
export function Card({
  as: Tag = "section",
  tone,
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "p" | "li" | "article"; tone?: CardTone }) {
  return <Tag className={cx("card", tone && `card-${tone}`, className)} {...rest} />;
}

/** A card that goes somewhere, the whole of it: one link, one stop for the keyboard. Nothing in it may take the focus. */
export function CardLink({ tone, className, ...rest }: ComponentProps<"a"> & { href: string; tone?: CardTone }) {
  return <a className={cx("card card-link", tone && `card-${tone}`, className)} {...rest} />;
}
