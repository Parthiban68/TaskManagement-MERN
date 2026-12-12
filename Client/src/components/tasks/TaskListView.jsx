import { useMemo, useState } from "react";
import {
  LuSearch,
  LuX,
  LuChevronUp,
  LuChevronDown,
  LuPaperclip,
  LuMessageCircle,
  LuPlus,
  LuCalendarDays,
} from "react-icons/lu";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import {
  PRIORITIES,
  PRIORITY_ORDER,
  STATUSES,
  STATUS_ORDER,
} from "../../lib/constants";
import { daysUntil, dueMeta } from "../../lib/date";
import { cn, taskProgress } from "../../lib/utils";

const DUE_TONES = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  primary: "bg-primary-soft text-primary",
  muted: "bg-surface-3 text-muted",
};

const COLUMNS = [
  { key: "title", label: "Task name", sortable: true, className: "min-w-[240px]" },
  { key: "status", label: "Status", sortable: true, className: "w-[130px]" },
  { key: "priority", label: "Priority", sortable: true, className: "w-[110px]" },
  { key: "assignee", label: "Assignee", sortable: true, className: "w-[130px]" },
  { key: "due", label: "Due date", sortable: true, className: "w-[120px]" },
  { key: "progress", label: "Progress", sortable: true, className: "w-[120px]" },
  { key: "attachments", label: "Files", sortable: true, className: "w-[70px]" },
  { key: "comments", label: "Comments", sortable: true, className: "w-[90px]" },
];

function SortButton({ column, sort, onSort }) {
  const active = sort.key === column.key;
  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className="focus-ring inline-flex items-center gap-1 rounded text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle transition-colors hover:text-ink"
    >
      {column.label}
      {column.sortable &&
        (active ? (
          sort.dir === "asc" ? (
            <LuChevronUp className="h-3 w-3 text-primary" />
          ) : (
            <LuChevronDown className="h-3 w-3 text-primary" />
          )
        ) : (
          <LuChevronDown className="h-3 w-3 opacity-30" />
        ))}
    </button>
  );
}

export function TaskListView({ tasks, onOpen, onCreate }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sort, setSort] = useState({ key: "due", dir: "asc" });

  const reset = () => {
    setQuery("");
    setStatus("all");
    setPriority("all");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (status !== "all" && task.status !== status) return false;
      if (priority !== "all" && task.priority !== priority) return false;
      if (q) {
        const haystack = [
          task.title,
          task.notes,
          task.milestone,
          ...(task.tags || []),
          ...(task.assignees || []).map((person) => person.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, query, status, priority]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const factor = sort.dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (sort.key) {
        case "title":
          return a.title.localeCompare(b.title) * factor;
        case "status":
          return (
            (STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)) *
            factor
          );
        case "priority":
          return (
            ((PRIORITIES[a.priority]?.rank || 2) -
              (PRIORITIES[b.priority]?.rank || 2)) *
            factor
          );
        case "assignee": {
          const an = a.assignees?.[0]?.name || "zzz";
          const bn = b.assignees?.[0]?.name || "zzz";
          return an.localeCompare(bn) * factor;
        }
        case "progress":
          return (taskProgress(a).percent - taskProgress(b).percent) * factor;
        case "attachments":
          return ((a.attachments?.length || 0) - (b.attachments?.length || 0)) * factor;
        case "comments":
          return ((a.comments?.length || 0) - (b.comments?.length || 0)) * factor;
        case "due":
        default: {
          const ad = a.due ? daysUntil(a.due) : Infinity;
          const bd = b.due ? daysUntil(b.due) : Infinity;
          return (ad - bd) * factor;
        }
      }
    });
    return list;
  }, [filtered, sort]);

  const onSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  };

  const hasFilters = Boolean(query.trim()) || status !== "all" || priority !== "all";

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-8 text-[12.5px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="focus-ring absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-subtle hover:bg-surface-3 hover:text-ink"
              aria-label="Clear search"
            >
              <LuX className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-[12px] font-medium text-ink transition-colors hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((key) => (
              <option key={key} value={key}>
                {STATUSES[key].label}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Filter by priority"
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-[12px] font-medium text-ink transition-colors hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All priorities</option>
            {PRIORITY_ORDER.map((key) => (
              <option key={key} value={key}>
                {PRIORITIES[key].label}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={reset}
              className="focus-ring h-9 rounded-lg px-2.5 text-[12px] font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              Reset
            </button>
          )}
          <span className="rounded-lg bg-surface-3 px-2.5 py-1.5 text-[11.5px] font-semibold tabular-nums text-subtle">
            {sorted.length} tasks
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-2/60">
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  className={cn("px-3 py-2.5 font-medium", column.className)}
                >
                  {column.sortable ? (
                    <SortButton column={column} sort={sort} onSort={onSort} />
                  ) : (
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                      {column.label}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((task) => {
              const statusMeta = STATUSES[task.status];
              const priorityMeta = PRIORITIES[task.priority] || PRIORITIES.medium;
              const due = dueMeta(task.due, task.status);
              const progress = taskProgress(task);
              return (
                <tr
                  key={task.id}
                  onClick={() => onOpen(task)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") onOpen(task);
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open task ${task.title}`}
                  className="cursor-pointer border-b border-border/70 last:border-0 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
                >
                  <td className="px-3 py-2.5">
                    <div className="flex items-start gap-2">
                      <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", statusMeta.dot)} />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-ink">
                          {task.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-muted">
                          {task.milestone || task.notes || "No description"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-semibold",
                        statusMeta.soft,
                        statusMeta.text
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium">
                      <span className={cn("h-1.5 w-1.5 rounded-full", priorityMeta.dot)} />
                      <span className={priorityMeta.text}>{priorityMeta.label}</span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    {task.assignees?.length ? (
                      <div className="flex items-center -space-x-1.5">
                        {task.assignees.slice(0, 3).map((person) => (
                          <Avatar
                            key={person.id}
                            name={person.name}
                            size="xs"
                            className="h-6 w-6 text-[8px] ring-2 ring-surface"
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {due ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium",
                          DUE_TONES[due.tone] || DUE_TONES.muted
                        )}
                      >
                        <LuCalendarDays className="h-3 w-3" />
                        {due.label}
                      </span>
                    ) : (
                      <span className="text-[11px] text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {progress.total ? (
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-3">
                          <div
                            className={cn("h-full rounded-full", statusMeta.bar)}
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-medium tabular-nums text-muted">
                          {progress.done}/{progress.total}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                      <LuPaperclip className="h-3.5 w-3.5 text-subtle" />
                      {task.attachments?.length || 0}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                      <LuMessageCircle className="h-3.5 w-3.5 text-subtle" />
                      {task.comments?.length || 0}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div className="grid place-items-center px-4 py-14 text-center">
            <p className="text-[13px] font-semibold text-ink">No tasks found</p>
            <p className="mt-1 text-[12px] text-muted">
              {hasFilters
                ? "Try clearing the filters or searching for something else."
                : "This project doesn't have any tasks yet."}
            </p>
            {hasFilters ? (
              <Button variant="secondary" size="sm" className="mt-4" onClick={reset}>
                Clear filters
              </Button>
            ) : (
              <Button size="sm" className="mt-4" onClick={() => onCreate?.()}>
                <LuPlus className="h-3.5 w-3.5" /> Add task
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
