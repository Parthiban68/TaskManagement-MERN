import { ProgressRing } from "../ui/ProgressRing";

const ROWS = [
  { key: "todo", label: "To do", dot: "bg-sky" },
  { key: "doing", label: "In progress", dot: "bg-violet" },
  { key: "done", label: "Completed", dot: "bg-success" },
];

export function ProgressCard({ value = 0, done = 0, doing = 0, todo = 0, total = 0 }) {
  const counts = { todo, doing, done };
  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-start justify-between gap-4 p-5 pb-4 sm:p-6 sm:pb-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-subtle">
            Overview
          </p>
          <h3 className="mt-1 font-display text-[1.35rem] font-bold leading-tight tracking-tight text-ink">
            Task progress
          </h3>
        </div>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary">
          {value}%
        </span>
      </div>

      <div className="flex items-center gap-5 px-5 pb-5 sm:px-6 sm:pb-6">
        <ProgressRing value={value} size={112} stroke={10}>
          <div className="text-center">
            <p className="font-display text-[1.55rem] font-bold leading-none text-ink">
              {value}%
            </p>
            <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-subtle">
              complete
            </p>
          </div>
        </ProgressRing>

        <dl className="flex-1 space-y-2">
          {ROWS.map((row) => (
            <div
              key={row.key}
              className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-3 py-2"
            >
              <span className={`h-2 w-2 rounded-full ${row.dot}`} />
              <dt className="flex-1 text-[11.5px] font-medium text-muted">
                {row.label}
              </dt>
              <dd className="text-[13px] font-bold tabular-nums text-ink">
                {counts[row.key]}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-2/60 px-5 py-3 sm:px-6">
        <p className="text-[11.5px] text-muted">
          {value >= 100
            ? "Everything is done — enjoy the quiet."
            : value >= 50
            ? "Past the halfway mark — keep going."
            : "Small steps compound. Pick one and begin."}
        </p>
        <span className="shrink-0 text-[11px] font-semibold text-subtle">
          {total} total
        </span>
      </div>
    </div>
  );
}
