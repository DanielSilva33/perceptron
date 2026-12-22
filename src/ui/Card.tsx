// Ported from harnaissance (MIT), web/src/ui/Card.tsx; changed: no metrics, a card that is a link. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ComponentProps, HTMLAttributes } from "react";
import { cx } from "./cx";
import "./Card.css";

/** A section of a page on its own surface. Renders a `<section>` unless `as` says otherwise. */
export function Card({
  as: Tag = "section",
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "p" | "li" | "article" }) {
  return <Tag className={cx("card", className)} {...rest} />;
}

/**
 * A card that goes somewhere, the whole of it: one link, one stop for the keyboard. Nothing in it may take the focus.
 * `quiet` has no surface until he points at it; `accent` is the one to look at first.
 */
export function CardLink({ tone, className, ...rest }: ComponentProps<"a"> & { href: string; tone?: "quiet" | "accent" | "ok" }) {
  return <a className={cx("card card-link", tone && `card-${tone}`, className)} {...rest} />;
}
