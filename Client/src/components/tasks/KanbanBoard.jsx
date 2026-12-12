import { useEffect, useRef, useState } from "react";
import {
  LuCalendarDays,
  LuMoreHorizontal,
  LuPaperclip,
  LuMessageCircle,
  LuFlag,
  LuPencil,
  LuTrash2,
  LuPlus,
  LuArrowRightLeft,
} from "react-icons/lu";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Avatar } from "../ui/Avatar";
import {
  PRIORITIES,
  STATUSES,
  STATUS_ORDER,
} from "../../lib/constants";
import { dueMeta } from "../../lib/date";
import { cn, taskProgress } from "../../lib/utils";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

const DUE_TONES = {
  danger: "text-danger bg-danger-soft",
  warning: "text-warning bg-warning-soft",
  primary: "text-primary bg-primary-soft",
  muted: "text-muted bg-surface-3",
};

function TaskMenu({ task, onEdit, onDelete, onMove }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="focus-ring grid h-6 w-6 place-items-center rounded-md text-subtle opacity-0 transition-all hover:bg-surface-3 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100"
        aria-label="Task actions"
        aria-expanded={open}
      >
        <LuMoreHorizontal className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-7 z-30 w-44 animate-dropdown-in rounded-lg border border-border bg-surface p-1 shadow-pop">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEdit(task);
            }}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-medium text-ink transition-colors hover:bg-surface-3"
          >
            <LuPencil className="h-3.5 w-3.5 text-subtle" /> Edit task
          </button>
          <div className="my-1 flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-subtle">
            <LuArrowRightLeft className="h-3 w-3" /> Move to
          </div>
          {STATUS_ORDER.filter((key) => key !== task.status).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setOpen(false);
                onMove(task, key);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <span className={cn("h-2 w-2 rounded-full", STATUSES[key].dot)} />
              {STATUSES[key].label}
            </button>
          ))}
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete(task);
            }}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-medium text-danger transition-colors hover:bg-danger-soft"
          >
            <LuTrash2 className="h-3.5 w-3.5" /> Delete task
          </button>
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onOpen, onEdit, onDelete, onMove, onDragStart, onDragEnd, dragging }) {
  const due = dueMeta(task.due, task.status);
  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
  const progress = taskProgress(task);
  const done = task.status === "done";
  const assignees = task.assignees || [];
  const comments = task.comments?.length || 0;
  const attachments = task.attachments?.length || 0;

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/task-id", task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart(task);
      }}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(task)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(task);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open task ${task.title}`}
      className={cn(
        "group cursor-pointer rounded-lg border border-border bg-surface p-3 shadow-soft outline-none transition-all duration-200 hover:border-border-strong hover:shadow-lift focus-visible:ring-2 focus-visible:ring-primary/30",
        dragging && "opacity-50"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        {due ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium",
              DUE_TONES[due.tone] || DUE_TONES.muted
            )}
          >
            <LuCalendarDays className="h-3 w-3" />
            {due.label}
          </span>
        ) : (
          <span className="text-[10px] font-medium text-subtle">No due date</span>
        )}
        <TaskMenu
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
        />
      </div>

      <h4
        className={cn(
          "mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-ink",
          done && "text-muted line-through decoration-border-strong"
        )}
      >
        {task.title}
      </h4>

      {task.notes ? (
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted">
          {task.notes}
        </p>
      ) : null}

      {task.milestone ? (
        <span className="mt-2 inline-flex items-center gap-1 rounded bg-surface-3 px-1.5 py-0.5 text-[10px] font-medium text-muted">
          <LuFlag className="h-2.5 w-2.5" />
          {task.milestone}
        </span>
      ) : null}

      {progress.total > 0 && (
        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[10px] font-medium text-subtle">
            <span>Progress</span>
            <span className="tabular-nums">
              {progress.done}/{progress.total}
            </span>
          </div>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className={cn("h-full rounded-full transition-all duration-500", STATUSES[task.status].bar)}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2.5">
        <div className="flex min-w-0 items-center">
          {assignees.length > 0 ? (
            <div className="flex items-center -space-x-1.5">
              {assignees.slice(0, 3).map((person) => (
                <Avatar
                  key={person.id}
                  name={person.name}
                  size="xs"
                  className="h-5 w-5 text-[8px] ring-2 ring-surface"
                />
              ))}
              {assignees.length > 3 && (
                <span className="grid h-5 w-5 place-items-center rounded-full bg-surface-3 text-[8px] font-semibold text-muted ring-2 ring-surface">
                  +{assignees.length - 3}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[10px] text-subtle">Unassigned</span>
          )}
        </div>

        <div className="flex items-center gap-2 text-subtle">
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium">
            <LuPaperclip className="h-3 w-3" />
            {attachments}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium">
            <LuMessageCircle className="h-3 w-3" />
            {comments}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide",
              priority.soft,
              priority.text
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>
        </div>
      </div>
    </article>
  );
}

export function KanbanBoard({ tasks, onOpen, onEdit, onCreate }) {
  const { setStatus, deleteTask } = useTasks();
  const toast = useToast();
  const [draggingId, setDraggingId] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const grouped = STATUS_ORDER.reduce((acc, key) => {
    acc[key] = tasks.filter((task) => task.status === key);
    return acc;
  }, {});

  const move = (task, status) => {
    if (task.status === status) return;
    setStatus(task.id, status);
    toast.success(
      `Moved to ${STATUSES[status].label}.`,
      "Task updated"
    );
  };

  return (
    <>
      <div className="grid grid-flow-col auto-cols-[280px] gap-3 overflow-x-auto pb-2 xl:grid-flow-row xl:auto-cols-auto xl:grid-cols-4">
        {STATUS_ORDER.map((key) => {
          const meta = STATUSES[key];
          const items = grouped[key] || [];
          const isOver = dragOver === key;
          return (
            <section
              key={key}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDragOver(key);
              }}
              onDragLeave={(event) => {
                if (event.currentTarget.contains(event.relatedTarget)) return;
                setDragOver((current) => (current === key ? null : current));
              }}
              onDrop={(event) => {
                event.preventDefault();
                const id =
                  event.dataTransfer.getData("text/task-id") || draggingId;
                const task = tasks.find((item) => item.id === id);
                setDragOver(null);
                setDraggingId(null);
                if (task) move(task, key);
              }}
              className={cn(
                "flex min-h-[420px] flex-col rounded-xl border bg-surface-2/60 transition-colors",
                isOver ? "border-primary/50 bg-primary-soft/40" : "border-border"
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-2 rounded-t-xl border-b px-3 py-2.5",
                  meta.soft,
                  meta.border
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                <h3 className={cn("flex-1 text-[12px] font-semibold", meta.text)}>
                  {meta.label}
                </h3>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    "bg-surface/70",
                    meta.text
                  )}
                >
                  {items.length}
                </span>
                <button
                  type="button"
                  onClick={() => onCreate(key)}
                  className={cn(
                    "focus-ring grid h-6 w-6 place-items-center rounded-md transition-colors hover:bg-surface/70",
                    meta.text
                  )}
                  aria-label={`Add task to ${meta.label}`}
                  title={`Add task to ${meta.label}`}
                >
                  <LuPlus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-2 p-2">
                {items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onOpen={onOpen}
                    onEdit={onEdit}
                    onMove={move}
                    onDelete={setPendingDelete}
                    dragging={draggingId === task.id}
                    onDragStart={(dragged) => setDraggingId(dragged.id)}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOver(null);
                    }}
                  />
                ))}

                {items.length === 0 && (
                  <div className="grid flex-1 place-items-center rounded-lg border border-dashed border-border-strong px-3 py-8 text-center">
                    <p className="text-[11px] font-medium text-subtle">
                      No tasks here
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onCreate(key)}
                  className="focus-ring mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border-strong py-1.5 text-[11px] font-medium text-muted transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                >
                  <LuPlus className="h-3 w-3" /> Add task
                </button>
              </div>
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
