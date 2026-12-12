import {
  LuCheck,
  LuCalendarDays,
  LuStar,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import { PRIORITIES } from "../../lib/constants";
import { dueMeta } from "../../lib/date";
import { cn, labelTone } from "../../lib/utils";

const DUE_TONES = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  primary: "bg-primary-soft text-primary",
  muted: "bg-surface-3 text-muted",
};

export function TaskRow({ task, onEdit, onDelete, onToggle, onToggleImportant }) {
  const done = task.status === "done";
  const due = dueMeta(task.due, task.status);
  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 transition-all duration-200 hover:border-border-strong hover:shadow-soft",
        done && "bg-surface-2/70"
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[7px] border-2 transition-all duration-200 focus-ring",
          done
            ? "border-transparent primary-gradient text-white"
            : "border-border-strong text-transparent hover:border-primary hover:text-primary/40"
        )}
        aria-pressed={done}
        aria-label={done ? `Mark ${task.title} as to do` : `Complete ${task.title}`}
      >
        <LuCheck className="h-3 w-3" strokeWidth={3.2} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="focus-ring min-w-0 flex-1 text-left"
          >
            <h3
              className={cn(
                "truncate text-[13.5px] font-semibold leading-snug text-ink transition-colors hover:text-primary",
                done && "text-muted line-through decoration-border-strong"
              )}
            >
              {task.title}
            </h3>
          </button>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => onToggleImportant(task.id)}
              className={cn(
                "focus-ring grid h-7 w-7 place-items-center rounded-lg transition-all",
                task.important
                  ? "text-accent"
                  : "text-subtle opacity-100 hover:text-accent sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              )}
              aria-pressed={task.important}
              aria-label="Toggle important"
              title="Important"
            >
              <LuStar
                className={cn("h-4 w-4", task.important && "fill-accent")}
              />
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="focus-ring grid h-7 w-7 place-items-center rounded-lg text-subtle transition-colors hover:bg-surface-2 hover:text-primary sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              aria-label="Edit task"
              title="Edit"
            >
              <LuPencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="focus-ring grid h-7 w-7 place-items-center rounded-lg text-subtle transition-colors hover:bg-danger-soft hover:text-danger sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              aria-label="Delete task"
              title="Delete"
            >
              <LuTrash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {task.notes ? (
          <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-muted">
            {task.notes}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          {due && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold",
                DUE_TONES[due.tone] || DUE_TONES.muted
              )}
            >
              <LuCalendarDays className="h-3 w-3" />
              {due.label}
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[10.5px] font-semibold",
              priority.text
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>
          {(task.tags || []).slice(0, 3).map((tag) => {
            const tone = labelTone(tag);
            return (
              <span
                key={tag}
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold",
                  tone.chip
                )}
              >
                {tag}
              </span>
            );
          })}
          {(task.tags || []).length > 3 && (
            <span className="text-[10.5px] font-medium text-subtle">
              +{task.tags.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
