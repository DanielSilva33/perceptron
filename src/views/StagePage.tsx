import { useEffect, useRef, useState, type ReactNode } from "react";
import { Page } from "@/components/Page";
import { Blocks, plain, Prose } from "@/components/Prose";
import { NewTag, StageStatus } from "@/components/StageStatus";
import type { ContentItem, Exercise, Id, Lesson, OutsideLink, Question, Stage } from "@/content";
import { stageSize, stepId } from "@/lib/path";
import { isNew, progress, stageProgress, useProgress, type Kind } from "@/lib/progress";
import { href } from "@/lib/router";
import { text } from "@/text";
import { Button, ButtonLink, Card, Check, EmptyState, Pill, ProgressBar, TextArea } from "@/ui";
import "./StagePage.css";

/** One stage from top to bottom, or the way back when the address names none. A part with no content is left out.
 * `at` is the id of the step it opens at. */
export function StagePage({ stage, at, next }: { stage: Stage | undefined; at?: string; next?: Stage }) {
  const { state } = useProgress();
  const body = usePlace(stage, at);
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
    <Page title={stage.title} lead={stage.question}>
      <div className="stage" ref={body}>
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

const lessonId = (id: Id) => stepId({ kind: "lesson", id });

/**
 * Opens the page at the step in the address, and keeps the lesson he is reading as the last place. The page as it
 * opens says nothing about where he reads, so only what he scrolls to after that counts.
 */
function usePlace(stage: Stage | undefined, at: string | undefined) {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const step = at && document.getElementById(at);
    if (step) {
      step.scrollIntoView();
      step.focus({ preventScroll: true });
    }
  }, [at]);

  const stageId = stage?.id;
  useEffect(() => {
    if (!stageId) return;
    let opened = false;
    // A line near the top of the screen: the lesson that crosses it is the one he reads.
    const seen = new IntersectionObserver((entries) => {
      const reading = opened && entries.find((e) => e.isIntersecting);
      opened = true;
      if (reading) progress.setLast(href.lesson(stageId, reading.target.id.slice(lessonId("").length)));
    }, { rootMargin: "-20% 0px -80% 0px" });
    for (const el of body.current?.querySelectorAll(".lesson") ?? []) seen.observe(el);
    return () => seen.disconnect();
  }, [stageId]);
  return body;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

function Done({ kind, id, name, children }: { kind: Kind; id: Id; name: string; children: string }) {
  const { state } = useProgress();
  return <Check checked={state.done[kind].includes(id)} onChange={(done) => progress.setDone(kind, id, done)} name={text.stage.markOf(children, name)}>{children}</Check>;
}

function Outside({ link }: { link: OutsideLink }) {
  return <a className="link" href={link.url} target="_blank" rel="noreferrer">{link.title}<span className="sr-only"> {text.newTab}</span></a>;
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
        {items.map((i) => (
          <Card as="li" key={i.id} className="item" id={stepId({ kind: "item", id: i.id })} tabIndex={-1}>
            <div>
              <h4><Outside link={i} />{added?.(i.id) && <>{" "}<NewTag /></>}</h4>
              <p className="muted">{i.author}</p>
              <p><Prose>{i.why}</Prose></p>
              <p className="item-facts">
                <Pill>{text.item.type[i.type]}</Pill>
                <Pill>{text.item.language[i.language]}</Pill>
                <Pill>{text.item.level[i.level]}</Pill>
                <Pill>{text.stage.minutes(i.minutes)}</Pill>
                <Pill>{text.item.access[i.access]}</Pill>
              </p>
            </div>
            <Done kind="item" id={i.id} name={i.title}>{text.stage.marks.item}</Done>
          </Card>
        ))}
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
