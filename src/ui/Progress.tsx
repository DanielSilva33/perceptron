import "./Progress.css";

export interface Part {
  done: number;
  total: number;
}

/** How much of one thing is done. The count goes beside it, in words. */
export function ProgressBar({ done, total, label }: Part & { label: string }) {
  // A bar whose most is 0 is not valid; nothing out of nothing is an empty bar.
  return <progress className="progress" value={done} max={Math.max(total, 1)} aria-label={label} />;
}

/** One bar per part, side by side: how far the whole is, and where. `label` says it all in words. */
export function ProgressTrack({ parts, label }: { parts: readonly (Part & { id: string })[]; label: string }) {
  return (
    <div className="progress-track" role="img" aria-label={label}>
      {parts.map((p) => (
        <progress key={p.id} aria-hidden="true" className="progress" value={p.done} max={Math.max(p.total, 1)} data-done={(p.total > 0 && p.done === p.total) || undefined} />
      ))}
    </div>
  );
}

/** A number in a ring that fills as it advances, and a check when it is over: told apart by the shape too. */
export function ProgressMark({ number, done, total }: Part & { number: number }) {
  const state = done === 0 ? "empty" : done < total ? "part" : "full";
  return (
    <svg className="progress-mark" data-state={state} viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
      <circle className="mark-base" cx="18" cy="18" r="16" />
      {state === "part" && (
        <circle className="mark-arc" cx="18" cy="18" r="16" pathLength={100} strokeDasharray={`${(done / total) * 100} 100`} transform="rotate(-90 18 18)" />
      )}
      {state === "full" ? <path className="mark-check" d="M11.5 18.5l4.5 4.5 8.5-9.5" /> : <text x="18" y="18" textAnchor="middle" dominantBaseline="central">{number}</text>}
    </svg>
  );
}
