import type { Id } from "@/content";
import { progress, useProgress, type Kind } from "@/lib/progress";
import { text } from "@/text";
import { Check } from "@/ui";

/** The mark of one thing he can finish, saved as he makes it. */
export function Done({ kind, id, name, children }: { kind: Kind; id: Id; name: string; children: string }) {
  const { state } = useProgress();
  return <Check checked={state.done[kind].includes(id)} onChange={(done) => progress.setDone(kind, id, done)} name={text.stage.markOf(children, name)}>{children}</Check>;
}
