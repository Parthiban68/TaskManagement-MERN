import { useState } from "react";
import {
  LuCheck,
  LuPlus,
  LuStar,
  LuTrash2,
  LuArrowRight,
  LuCalendarDays,
} from "react-icons/lu";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { PRIORITIES } from "../../lib/constants";
import { dueMeta } from "../../lib/date";
import { cn, labelTone } from "../../lib/utils";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

const COLUMNS = [
  { key: "todo", label: "To do", dot: "bg-sky", soft: "bg-sky-soft text-sky" },
  { key: "doing", label: "In progress", dot: "bg-accent", soft: "bg-accent-soft text-accent" },
  { key: "done", label: "Completed", dot: "bg-success", soft: "bg-success-soft text-success" },
];

const DUE_TONES = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  primary: "bg-primary-soft text-primary",
  muted: "bg-surface-3 text-muted",
};

function BoardCard({ task, onEdit, onAdvance, onToggle, onToggleImportant, onDelete }) {
  const done = task.status === "done";
  const due = dueMeta(task.due, task.status);
  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;

  return (
    <div className="group rounded-xl border border-border bg-surface p-3 shadow-soft transition-all duration-200 hover:border-border-strong hover:shadow-lift">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
            priority.soft,
            priority.text
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
          {priority.label}
        </span>
        <button
          type="button"
          onClick={() => onToggleImportant(task.id)}
          className={cn(
            "focus-ring grid h-6 w-6 place-items-center rounded-md transition-colors",
            task.important
              ? "text-accent"
              : "text-subtle hover:text-accent"
          )}
          aria-pressed={task.important}
          aria-label="Toggle important"
        >
          <LuStar className={cn("h-3.5 w-3.5", task.important && "fill-accent")} />
        </button>
      </div>

      <div className="mt-2 flex items-start gap-2">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className={cn(
            "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border-2 transition-all focus-ring",
            done
              ? "border-transparent primary-gradient text-white"
              : "border-border-strong text-transparent hover:border-primary"
          )}
          aria-pressed={done}
          aria-label={done ? "Mark as to do" : "Mark as complete"}
        >
          <LuCheck className="h-2.5 w-2.5" strokeWidth={3.2} />
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="focus-ring min-w-0 flex-1 text-left"
        >
          <p
            className={cn(
              "line-clamp-2 text-[13px] font-semibold leading-snug text-ink transition-colors hover:text-primary",
              done && "text-muted line-through decoration-border-strong"
            )}
          >
            {task.title}
          </p>
        </button>
      </div>

      {task.notes ? (
        <p className="mt-1.5 line-clamp-2 pl-6 text-[11.5px] leading-relaxed text-muted">
          {task.notes}
        </p>
      ) : null}

      {task.tags?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 pl-6">
          {task.tags.slice(0, 3).map((tag) => {
            const tone = labelTone(tag);
            return (
              <span
                key={tag}
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                  tone.chip
                )}
              >
                {tag}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2.5">
        {due ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
              DUE_TONES[due.tone] || DUE_TONES.muted
            )}
          >
            <LuCalendarDays className="h-3 w-3" />
            {due.label}
          </span>
        ) : (
          <span className="text-[10px] font-medium text-subtle">No due date</span>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onAdvance(task)}
            className="focus-ring grid h-6 w-6 place-items-center rounded-md text-subtle transition-colors hover:bg-primary-soft hover:text-primary"
            aria-label="Move to next status"
            title="Move forward"
          >
            <LuArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="focus-ring grid h-6 w-6 place-items-center rounded-md text-subtle opacity-100 transition-colors hover:bg-danger-soft hover:text-danger sm:opacity-0 sm:group-hover:opacity-100"
            aria-label="Delete task"
            title="Delete"
          >
            <LuTrash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function TaskBoard({ tasks, onEdit, onCreate }) {
  const { deleteTask, toggleComplete, toggleImportant, setStatus } = useTasks();
  const toast = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);

  const grouped = COLUMNS.reduce((acc, column) => {
    acc[column.key] = tasks.filter((task) => task.status === column.key);
    return acc;
  }, {});

  const advance = (task) => {
    const next = task.status === "todo" ? "doing" : task.status === "doing" ? "done" : "todo";
    setStatus(task.id, next);
    const label = COLUMNS.find((c) => c.key === next)?.label || next;
    toast.success(`Moved to ${label.toLowerCase()}.`, "Task updated");
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((column) => {
          const items = grouped[column.key] || [];
          return (
            <section
              key={column.key}
              className="flex flex-col rounded-2xl border border-border bg-surface-2/60 p-3"
            >
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className={cn("h-2 w-2 rounded-full", column.dot)} />
                <h3 className="flex-1 text-[12.5px] font-bold text-ink">
                  {column.label}
                </h3>
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[10.5px] font-bold",
                    column.soft
                  )}
                >
                  {items.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                {items.map((task) => (
                  <BoardCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onAdvance={advance}
                    onToggle={toggleComplete}
                    onToggleImportant={toggleImportant}
                    onDelete={setPendingDelete}
                  />
                ))}

                {items.length === 0 && (
                  <div className="grid place-items-center rounded-xl border border-dashed border-border-strong px-3 py-8 text-center">
                    <p className="text-[11.5px] font-medium text-subtle">
                      No tasks here
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onCreate}
                className="focus-ring mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong py-2 text-[12px] font-semibold text-muted transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
              >
                <LuPlus className="h-3.5 w-3.5" /> Add task
              </button>
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteTask(pendingDelete.id);
          toast.success("The task has been removed.", "Task deleted");
        }}
        title="Delete this task?"
        message={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently removed. This can't be undone.`
            : ""
        }
        confirmLabel="Delete task"
      />
    </>
  );
}
