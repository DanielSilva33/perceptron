import type { StageProgress } from "@/lib/progress";
import { text } from "@/text";
import { Pill, StateIcon } from "@/ui";
import "./StageStatus.css";

const LOOK = {
  not_started: { icon: "empty" },
  in_progress: { icon: "half", tone: "accent" },
  done: { icon: "check", tone: "ok" },
} as const;

type Props = { progress: StageProgress };

/** On what was added to a stage after he finished it, and on that stage, until he marks it. */
export const NewTag = () => <Pill tone="new">{text.stage.isNew}</Pill>;

/** The state of a stage, in words and with its own icon and colour. A stage with nothing to mark has none, and says why. */
export function StageStatus({ progress: { state, hasNew } }: Props) {
  if (state === "preparing") return <span>{text.stage.preparing}</span>;
  return (
    <span className="stage-status">
      <Pill {...LOOK[state]}>{text.stage.states[state]}</Pill>
      {hasNew && <>{" "}<NewTag /></>}
    </span>
  );
}

/** The same where there is only room for icons, a star in the place of the tag: the words are for who hears the page or points at it. */
export function StageStatusIcon({ progress: { state, hasNew } }: Props) {
  const words = state === "preparing" ? text.stage.preparing : text.stage.states[state];
  return (
    <>
      {hasNew && (
        <>
          <span className="stage-status-icon stage-status-new" title={text.stage.isNew}>
            <StateIcon icon="new" tone="accent" />
            <span className="sr-only">{text.stage.isNew}</span>
          </span>{" "}
        </>
      )}
      <span className="stage-status-icon" title={words}>
        {state !== "preparing" && <StateIcon {...LOOK[state]} />}
        <span className="sr-only">{words}</span>
      </span>
    </>
  );
}
