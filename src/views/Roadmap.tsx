import { Page } from "@/components/Page";
import { StageStatus } from "@/components/StageStatus";
import type { Stage } from "@/content";
import { resume, stageSize, type Resume } from "@/lib/path";
import { stageProgress, useProgress, type StageProgress } from "@/lib/progress";
import { href } from "@/lib/router";
import { text } from "@/text";
import { CardLink, EmptyState, ProgressBar, ProgressMark, ProgressTrack } from "@/ui";
import "./Roadmap.css";

const TONE = { not_started: "quiet", in_progress: undefined, done: "ok" } as const;

/** How far he is and where he goes on, then the stages in order; the empty state only while there are none. */
export function Roadmap({ stages }: { stages: readonly Stage[] }) {
  const { state } = useProgress();
  const path = stages.map((stage) => ({ stage, progress: stageProgress(stage, state) }));
  const on = resume(stages, state);
  if (!on) {
    return (
      <Page title={text.nav.roadmap} lead={text.roadmap.lead}>
        <EmptyState title={text.roadmap.empty.title}><p>{text.roadmap.empty.body}</p></EmptyState>
      </Page>
    );
  }
  return (
    <Page title={text.nav.roadmap} lead={text.roadmap.lead}>
      <div className="roadmap">
        <div className="roadmap-top">
          <Total path={path} />
          <Continue on={on} />
        </div>
        <h2 id="roadmap-stages">{text.nav.stages}</h2>
        <ol className="roadmap-list" aria-labelledby="roadmap-stages">
          {path.map((p) => <StageCard key={p.stage.id} {...p} />)}
        </ol>
      </div>
    </Page>
  );
}

function Total({ path }: { path: readonly { stage: Stage; progress: StageProgress }[] }) {
  const stagesDone = path.filter((p) => p.progress.state === "done").length;
  const done = path.reduce((sum, p) => sum + p.progress.done, 0);
  const total = path.reduce((sum, p) => sum + p.progress.total, 0);
  const steps = text.stage.count(done, total);
  return (
    <section className="roadmap-total" aria-labelledby="roadmap-total">
      <h2 id="roadmap-total">{text.roadmap.total}</h2>
      <p><strong>{stagesDone}</strong> {text.roadmap.stagesDone(path.length)}</p>
      <ProgressTrack parts={path.map(({ stage, progress }) => ({ id: stage.id, ...progress }))} label={text.roadmap.track(stagesDone, path.length, steps)} />
      <p className="muted">{steps}</p>
    </section>
  );
}

function Continue({ on: { kind, stage, lesson } }: { on: Resume }) {
  return (
    <CardLink tone="accent" className="roadmap-continue" href={lesson ? href.lesson(stage.id, lesson.id) : href.stage(stage.id)}>
      <span className="roadmap-kind">{text.roadmap.resume[kind]}</span>
      <strong>{text.stage.numbered(stage.number, stage.title)}</strong>
      {lesson && <span>{text.stage.lesson(stage.lessons.indexOf(lesson) + 1, lesson.title)}</span>}
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" /></svg>
    </CardLink>
  );
}

function StageCard({ stage: s, progress }: { stage: Stage; progress: StageProgress }) {
  const id = `stage-${s.id}`;
  const count = text.stage.count(progress.done, progress.total);
  return (
    <li data-state={progress.state}>
      <ProgressMark number={s.number} {...progress} />
      {/* Named by its title, and the rest described: the whole card read as one name is too long. */}
      <CardLink tone={TONE[progress.state]} className="stage-card" href={href.stage(s.id)} aria-labelledby={`${id}-title`} aria-describedby={`${id}-question ${id}-facts`}>
        <div>
          <h3 id={`${id}-title`}>{text.stage.numbered(s.number, s.title)}</h3>
          <p id={`${id}-question`} className="muted">{s.question}</p>
        </div>
        <div id={`${id}-facts`} className="stage-facts">
          <StageStatus state={progress.state} />
          <span className="stage-size">{text.stage.size(stageSize(s))}</span>
          <ProgressBar {...progress} label={text.stage.progress} />
          <span className="stage-count">{count}</span>
        </div>
      </CardLink>
    </li>
  );
}
