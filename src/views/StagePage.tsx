import { useEffect, useRef, useState, type ReactNode } from "react";
import { ContentCard } from "@/components/ContentCard";
import { Done } from "@/components/Done";
import { Outside } from "@/components/Outside";
import { Page } from "@/components/Page";
import { Blocks, plain, Prose } from "@/components/Prose";
import { StageIndex } from "@/components/StageIndex";
import { NewTag, StageStatus } from "@/components/StageStatus";
import type { ContentItem, Exercise, Id, Lesson, Question, Stage } from "@/content";
import { stageSize, stepId } from "@/lib/path";
import { isNew, progress, stageProgress, useProgress, type Kind } from "@/lib/progress";
import { indexIds, lessonId, readingAt } from "@/lib/reading";
import { href, useSamePageVisits } from "@/lib/router";
import { text } from "@/text";
import { Button, ButtonLink, Card, EmptyState, ProgressBar, TextArea } from "@/ui";
import "./StagePage.css";

/** One stage from top to bottom, or the way back when the address names none. A part with no content is left out.
 * `at` is the id of the step it opens at. */
export function StagePage({ stage, at, next }: { stage: Stage | undefined; at?: string; next?: Stage }) {
  const { state } = useProgress();
  const current = usePlace(stage, at);
  const back = <ButtonLink href={href.roadmap}>{text.backToRoadmap}</ButtonLink>;
  if (!stage) {
    return (
      <Page title={text.stage.missing.title}>
        <EmptyState title={text.stage.missing.heading} action={back}><p>{text.stage.missing.body}</p></EmptyState>
      </Page>
    );
  }
  const { why, lessons, items, exercise, questions } = stage;
  if (why === null && lessons.length + items.length + questions.length === 0 && !exercise) {
    return (
      <Page title={stage.title} lead={stage.question}>
        <EmptyState title={text.stage.preparing} action={back}><p>{text.stage.empty.body}</p></EmptyState>
      </Page>
    );
  }
  const now = stageProgress(stage, state);
  const { done, total } = now;
  const added = (kind: Kind, id: Id) => isNew({ kind, id }, stage, state);
  const essential = items.filter((i) => i.essential);
  const extra = items.filter((i) => !i.essential);
  return (
    <Page title={stage.title} lead={stage.question} aside={now.state !== "preparing" && <StageIndex stage={stage} current={current} />}>
      <div className="stage">
        <div className="stage-head">
          <StageStatus progress={now} />
          {now.state !== "preparing" && (
            <>
              <span>{text.stage.size(stageSize(stage))}</span>
              <ProgressBar done={done} total={total} label={text.stage.progress} />
              <span>{text.stage.count(done, total)}</span>
            </>
          )}
        </div>

        {why !== null && <Section id="why" title={text.stage.why}><p className="stage-why"><Prose>{why}</Prose></p></Section>}

        {lessons.length > 0 && (
          <Section id="lessons" title={text.stage.lessons}>
            {lessons.map((l, i) => <LessonCard key={l.id} lesson={l} number={i + 1} added={added("lesson", l.id)} />)}
          </Section>
        )}

        {items.length > 0 && (
          <Section id="items" title={text.stage.items}>
            {essential.length > 0 && <Items title={text.stage.essential} items={essential} added={(id) => added("item", id)} />}
            {extra.length > 0 && <Items title={text.stage.extra} items={extra} />}
          </Section>
        )}

        {exercise && <Section id="exercise" title={text.stage.exercise}><ExerciseCard exercise={exercise} added={added("exercise", exercise.id)} /></Section>}

        {questions.length > 0 && (
          <Section id="questions" title={text.stage.questions}>
            <ol className="stage-list">{questions.map((q) => <QuestionCard key={q.id} question={q} added={added("question", q.id)} />)}</ol>
          </Section>
        )}

        <Section id="note" title={text.stage.note.title}>
          <TextArea aria-labelledby="note" placeholder={text.stage.note.placeholder} value={state.notes[stage.id] ?? ""} onChange={(e) => progress.setNote(stage.id, e.target.value)} />
        </Section>

        <div className="stage-end">
          {back}
          {next && <ButtonLink href={href.stage(next.id)}>{text.stage.next(next.title)}</ButtonLink>}
        </div>
      </div>
    </Page>
  );
}

/**
 * Opens the page at the step in the address, keeps the lesson he is reading as the last place, and returns the id of the
 * part he is reading. The page as it opens says nothing about where he reads, so only what he scrolls to after that is kept.
 */
function usePlace(stage: Stage | undefined, at: string | undefined): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  /** Where the page stood when an address opened it at a part. While it stands there, that part is the one he reads. */
  const opened = useRef<{ part: string; y: number } | null>(null);
  // An entry of the index may be the address he is already at, after a scroll away from it.
  const visits = useSamePageVisits();

  useEffect(() => {
    if (!stage) return;
    const ids = indexIds(stage);
    const read = () => {
      const y = window.scrollY;
      if (opened.current?.y === y) return opened.current.part;
      const { scrollHeight, clientHeight: height } = document.documentElement;
      const tops = ids.flatMap((id) => document.getElementById(id) ?? []).map((e) => ({ id: e.id, top: e.getBoundingClientRect().top }));
      return readingAt(tops, { height, past: y, left: scrollHeight - height - y });
    };

    opened.current = null;
    const step = at && document.getElementById(at);
    if (step) {
      step.scrollIntoView();
      step.focus({ preventScroll: true });
      // An item or a question is in the part that starts before it.
      const part = ids.findLast((id) => {
        const e = document.getElementById(id);
        return e === step || (e && e.compareDocumentPosition(step) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      if (part) opened.current = { part, y: window.scrollY };
    }
    setCurrent(read());

    const follow = () => {
      const part = read();
      setCurrent(part);
      const lesson = stage.lessons.find((l) => lessonId(l.id) === part);
      const place = lesson && href.lesson(stage.id, lesson.id);
      if (place && place !== progress.get().state.last) progress.setLast(place);
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [stage, at, visits]);
  return current;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>{title}</h2>
      {children}
    </section>
  );
}

function LessonCard({ lesson: l, number, added }: { lesson: Lesson; number: number; added: boolean }) {
  return (
    <Card as="article" className="lesson" id={lessonId(l.id)} tabIndex={-1} aria-labelledby={`${lessonId(l.id)}-title`}>
      <header>
        <span>{text.stage.lessonNumber(number)} · {text.stage.minutes(l.minutes)}</span>{added && <>{" "}<NewTag /></>}
        <h3 id={`${lessonId(l.id)}-title`}>{l.title}</h3>
      </header>
      <Blocks blocks={l.body} />
      <dl className="standing">
        {(["known", "simplified", "debated"] as const).map((k) => (
          <div key={k}>
            <dt>{text.stage.standing[k]}</dt>
            <dd><Prose>{l.standing[k]}</Prose></dd>
          </div>
        ))}
      </dl>
      <div className="sources">
        <h4>{text.stage.sources}</h4>
        {l.sources.length > 0
          ? <ul>{l.sources.map((s) => <li key={s.url}><Outside link={s} /> · {s.author}</li>)}</ul>
          : <p>{text.stage.noSources}</p>}
      </div>
      <Done kind="lesson" id={l.id} name={l.title}>{text.stage.marks.lesson}</Done>
    </Card>
  );
}

/** Extra content is never new: it does not open the stage again. */
function Items({ title, items, added }: { title: string; items: readonly ContentItem[]; added?: (id: Id) => boolean }) {
  return (
    <>
      <h3>{title}</h3>
      <ul className="stage-list">
        {items.map((i) => <ContentCard key={i.id} item={i} added={added?.(i.id)} />)}
      </ul>
    </>
  );
}

function ExerciseCard({ exercise: e, added }: { exercise: Exercise; added: boolean }) {
  return (
    <Card as="article" id={stepId({ kind: "exercise", id: e.id })} tabIndex={-1}>
      <header>
        <span>{text.stage.minutes(e.minutes)}</span>{added && <>{" "}<NewTag /></>}
        <h3>{e.title}</h3>
      </header>
      <Blocks blocks={e.task} />
      <p className="block"><strong>{text.stage.doneWhen}</strong> <Prose>{e.doneWhen}</Prose></p>
      <Done kind="exercise" id={e.id} name={e.title}>{text.stage.marks.exercise}</Done>
    </Card>
  );
}

function QuestionCard({ question: q, added }: { question: Question; added: boolean }) {
  const [shown, setShown] = useState(false);
  const answer = `answer-${q.id}`;
  return (
    <Card as="li" id={stepId({ kind: "question", id: q.id })} tabIndex={-1}>
      <p className="question"><Prose>{q.question}</Prose>{added && <>{" "}<NewTag /></>}</p>
      <div id={answer} hidden={!shown}><p className="block"><Prose>{q.answer}</Prose></p></div>
      <div className="question-actions">
        <Button aria-expanded={shown} aria-controls={answer} onClick={() => setShown(!shown)}>{shown ? text.stage.hideAnswer : text.stage.showAnswer}</Button>
        <Done kind="question" id={q.id} name={plain(q.question)}>{text.stage.marks.question}</Done>
      </div>
    </Card>
  );
}
