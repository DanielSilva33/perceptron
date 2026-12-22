import type { StageProgress } from "@/lib/progress";
import { text } from "@/text";
import { Pill, StateIcon } from "@/ui";

const LOOK = {
  not_started: { icon: "empty" },
  in_progress: { icon: "half", tone: "accent" },
  done: { icon: "check", tone: "ok" },
} as const;

type Props = { state: StageProgress["state"] };

/** The state of a stage, in words and with its own icon and colour. A stage with nothing to mark has none, and says why. */
export function StageStatus({ state }: Props) {
  if (state === "preparing") return <span>{text.stage.preparing}</span>;
  return <Pill {...LOOK[state]}>{text.stage.states[state]}</Pill>;
}

/** The same where there is only room for the icon: the words are for who hears the page or points at it. */
export function StageStatusIcon({ state }: Props) {
  const words = state === "preparing" ? text.stage.preparing : text.stage.states[state];
  return (
    <span className="stage-status-icon" title={words}>
      {state !== "preparing" && <StateIcon {...LOOK[state]} />}
      <span className="sr-only">{words}</span>
    </span>
  );
}
