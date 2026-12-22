import type { OutsideLink } from "@/content";
import { text } from "@/text";

/** A link to another site, in its own tab. */
export function Outside({ link }: { link: OutsideLink }) {
  return <a className="link" href={link.url} target="_blank" rel="noreferrer">{link.title}<span className="sr-only"> {text.newTab}</span></a>;
}
