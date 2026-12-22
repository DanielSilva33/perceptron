import type { StageProgress } from "@/lib/progress";
import { text } from "@/text";
import { Pill } from "@/ui";

const LOOK = {
  not_started: { icon: "empty" },
  in_progress: { icon: "half", tone: "accent" },
  done: { icon: "check", tone: "ok" },
} as const;

/** The state of a stage, in words and with its own icon and colour. */
export function StageStatus({ state }: { state: StageProgress["state"] }) {
  return <Pill {...LOOK[state]}>{text.stage.states[state]}</Pill>;
}
