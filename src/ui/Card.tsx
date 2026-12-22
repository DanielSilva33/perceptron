// Ported from harnaissance (MIT), web/src/ui/Card.tsx; changed: no metrics. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { HTMLAttributes } from "react";
import { cx } from "./cx";
import "./Card.css";

/** A section of a page on its own surface. Renders a `<section>` unless `as` says otherwise. */
export function Card({
  as: Tag = "section",
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "p" }) {
  return <Tag className={cx("card", className)} {...rest} />;
}
