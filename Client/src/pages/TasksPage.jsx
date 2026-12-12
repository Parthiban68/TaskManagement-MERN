import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { LuPlus, LuLayoutList, LuLayoutGrid } from "react-icons/lu";
import { useTasks } from "../context/TaskContext";
import { TaskToolbar } from "../components/tasks/TaskToolbar";
import { TaskList } from "../components/tasks/TaskList";
import { TaskBoard } from "../components/tasks/TaskBoard";
import { QuickAdd } from "../components/tasks/QuickAdd";
import { Button } from "../components/ui/Button";
import { VIEW_META } from "../lib/constants";
import { filterTasks, sortTasks } from "../lib/selectors";
import { cn } from "../lib/utils";

const EMPTY_COPY = {
  all: {
    title: "A blank page, in the best way",
    description:
      "Your workspace is empty. Add your first task and start shaping your day.",
  },
  today: {
    title: "Today is clear",
    description: "Nothing is due today. Add a task or savour the space.",
  },
  upcoming: {
    title: "Nothing coming up",
    description: "No tasks due in the next two weeks. A good time to plan ahead.",
  },
  important: {
    title: "No starred tasks yet",
    description: "Mark a task important and it will gather here for easy focus.",
  },
  doing: {
    title: "Nothing in progress",
    description: "Move a task to In progress when you start working on it.",
  },
  done: {
    title: "Nothing completed yet",
    description: "Finished tasks will settle here — proof of your progress.",
  },
};

export default function TasksPage({ view = "all" }) {
  const { tasks } = useTasks();
  const { openCreate, openEdit } = useOutletContext();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("due");
  const [mode, setMode] = useState("list");

  const urlQuery = searchParams.get("q") || "";

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const meta = VIEW_META[view] || VIEW_META.all;
  const copy = EMPTY_COPY[view] || EMPTY_COPY.all;

  const hasFilters =
    Boolean(query.trim()) || priority !== "all" || status !== "all";

  const visible = useMemo(() => {
    const filtered = filterTasks(tasks, { view, query, priority, status });
    return sortTasks(filtered, sort);
  }, [tasks, view, query, priority, status, sort]);

  const reset = () => {
    setQuery("");
    setPriority("all");
    setStatus("all");
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary shadow-soft ring-1 ring-border">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {meta.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[2.15rem] font-extrabold leading-[1.06] tracking-tightest text-ink sm:text-[2.55rem]">
            {meta.title}
          </h1>
          <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted">
            {meta.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="inline-flex h-10 items-center rounded-xl border border-border bg-surface p-1 shadow-soft">
            {[
              { key: "list", label: "List", icon: LuLayoutList },
              { key: "board", label: "Board", icon: LuLayoutGrid },
            ].map((option) => {
              const Icon = option.icon;
              const active = mode === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setMode(option.key)}
                  aria-pressed={active}
                  className={cn(
                    "focus-ring inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-semibold transition-all",
                    active
                      ? "bg-primary-soft text-primary"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              );
            })}
          </div>

          <Button onClick={openCreate} size="lg">
            <LuPlus className="h-[18px] w-[18px]" /> New task
          </Button>
        </div>
      </header>

      <div className="mb-5">
        <QuickAdd />
      </div>

      <div className="card-surface p-4 sm:p-5">
        <TaskToolbar
          query={query}
          onQuery={setQuery}
          priority={priority}
          onPriority={setPriority}
          status={status}
          onStatus={setStatus}
          showStatus={view === "all"}
          sort={sort}
          onSort={setSort}
          resultCount={visible.length}
          hasFilters={hasFilters}
          onReset={reset}
        />
      </div>

      <div className="mt-4">
        {mode === "list" ? (
          <div className="card-surface p-3 sm:p-4">
            <TaskList
              tasks={visible}
              onEdit={openEdit}
              emptyTitle={copy.title}
              emptyDescription={copy.description}
              emptyAction={
                <Button onClick={openCreate} variant="soft">
                  <LuPlus className="h-4 w-4" /> Add your first task
                </Button>
              }
            />
          </div>
        ) : (
          <TaskBoard tasks={visible} onEdit={openEdit} onCreate={openCreate} />
        )}
      </div>
    </div>
  );
}
