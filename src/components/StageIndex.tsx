import { useLayoutEffect, useRef } from "react";
import type { Stage } from "@/content";
import { isDone, useProgress } from "@/lib/progress";
import { lessonId, stageSections } from "@/lib/reading";
import { href } from "@/lib/router";
import { text } from "@/text";
import { MenuItem } from "@/ui";
import "./StageIndex.css";

/** What is on the page of a stage: the lessons, each with its mark, then the other parts. `current` is the id of the one he reads. */
export function StageIndex({ stage, current }: { stage: Stage; current: string | null }) {
  const { state } = useProgress();
  const nav = useRef<HTMLElement>(null);
  const here = (id: string) => id === current && "location";
  const { index } = text.stage;

  // Only the index moves: scrollIntoView would move the page too.
  useLayoutEffect(() => {
    const list = nav.current;
    const entry = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !entry) return;
    const end = entry.offsetTop + entry.offsetHeight;
    if (entry.offsetTop < list.scrollTop) list.scrollTop = entry.offsetTop;
    else if (end > list.scrollTop + list.clientHeight) list.scrollTop = end - list.clientHeight;
  }, [current]);

  return (
    <nav ref={nav} className="stage-index" aria-labelledby="stage-index">
      <div id="stage-index" className="stage-index-title">{index.title}</div>
      {stage.lessons.map((l) => {
        const done = isDone({ kind: "lesson", id: l.id }, state);
        return (
          <MenuItem key={l.id} href={href.lesson(stage.id, l.id)} current={here(lessonId(l.id))} done={done}>
            {l.title}<span className="sr-only"> {done ? index.done : index.toDo}</span>
          </MenuItem>
        );
      })}
      {stage.lessons.length > 0 && <div className="stage-index-line" />}
      {stageSections(stage).map((s) => (
        <MenuItem key={s} href={href.section(stage.id, s)} current={here(s)}>{s === "note" ? text.stage.note.title : text.stage[s]}</MenuItem>
      ))}
    </nav>
  );
}
