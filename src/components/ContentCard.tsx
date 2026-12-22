import type { ContentItem, Stage } from "@/content";
import { stepId } from "@/lib/path";
import { href } from "@/lib/router";
import { text } from "@/text";
import { Card, Pill } from "@/ui";
import { Done } from "./Done";
import { Outside } from "./Outside";
import { Prose } from "./Prose";
import { NewTag } from "./StageStatus";
import "./ContentCard.css";

/** A curated item. Out of its stage, it says which one it is from and whether it is essential, as nothing around it does.
 * `added`: it came to the stage after he finished it. */
export function ContentCard({ item: i, from, added }: { item: ContentItem; from?: Stage; added?: boolean }) {
  const Title = from ? "h2" : "h4";
  return (
    <Card as="li" className="item" id={stepId({ kind: "item", id: i.id })} tabIndex={-1}>
      <div>
        <Title className="item-title"><Outside link={i} />{added && <>{" "}<NewTag /></>}</Title>
        <p className="muted">{i.author}{from && <> · <a className="link" href={href.stage(from.id)}>{text.stage.numbered(from.number, from.title)}</a></>}</p>
        <p><Prose>{i.why}</Prose></p>
        <p className="item-facts">
          {from && <Pill tone={i.essential ? "accent" : undefined}>{i.essential ? text.item.essential : text.item.extra}</Pill>}
          <Pill>{text.item.type[i.type]}</Pill>
          <Pill>{text.item.language[i.language]}</Pill>
          <Pill>{text.item.level[i.level]}</Pill>
          <Pill>{text.stage.minutes(i.minutes)}</Pill>
          <Pill>{text.item.access[i.access]}</Pill>
        </p>
      </div>
      <Done kind="item" id={i.id} name={i.title}>{text.stage.marks.item}</Done>
    </Card>
  );
}
