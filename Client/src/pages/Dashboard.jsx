import { useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  LuArrowUpRight,
  LuPlus,
  LuSun,
  LuCalendarClock,
  LuCheckCircle,
  LuCircleDashed,
} from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import { StatCard } from "../components/dashboard/StatCard";
import { ProgressCard } from "../components/dashboard/ProgressCard";
import { ActivityChart } from "../components/dashboard/ActivityChart";
import { TaskList } from "../components/tasks/TaskList";
import { Button } from "../components/ui/Button";
import { formatLongDate, greeting } from "../lib/date";
import { isToday } from "../lib/date";
import { nextUpcoming } from "../lib/selectors";

function CardHeader({ eyebrow, title, to, linkLabel = "See all" }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-subtle">
          {eyebrow}
        </p>
        <h2 className="mt-1 font-display text-[1.4rem] font-bold leading-tight tracking-tight text-ink">
          {title}
        </h2>
      </div>
      {to && (
        <Link
          to={to}
          className="focus-ring inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:bg-primary-soft"
        >
          {linkLabel} <LuArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, stats } = useTasks();
  const { openCreate, openEdit } = useOutletContext();

  const focus = useMemo(
    () =>
      tasks
        .filter(
          (t) => t.status !== "done" && (isToday(t.due) || t.status === "doing")
        )
        .slice(0, 5),
    [tasks]
  );

  const upcoming = useMemo(() => nextUpcoming(tasks, 4), [tasks]);

  const firstName = user?.name?.split(" ")[0] || "there";
  const openCount = stats.total - stats.done;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-violet-soft px-3 py-1 text-[11px] font-semibold text-primary-hover shadow-soft ring-1 ring-violet/20">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {formatLongDate(new Date())}
          </p>
          <h1 className="mt-3 font-display text-[2.2rem] font-extrabold leading-[1.05] tracking-tightest text-ink sm:text-[2.7rem]">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted">
            {openCount === 0 && stats.total > 0
              ? "You're all caught up. Enjoy the breathing room."
              : "Here's your workspace at a glance. Pick the next task and keep moving."}
          </p>
        </div>
        <Button onClick={openCreate} size="lg" className="shrink-0">
          <LuPlus className="h-[18px] w-[18px]" /> New task
        </Button>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Open tasks"
          value={openCount}
          hint={`${stats.total} total in workspace`}
          tone="primary"
          icon={LuSun}
        />
        <StatCard
          label="Due today"
          value={stats.today}
          hint={stats.overdue ? `${stats.overdue} overdue` : "Nothing overdue"}
          tone="warning"
          icon={LuCalendarClock}
        />
        <StatCard
          label="In progress"
          value={stats.doing}
          hint="Actively moving"
          tone="violet"
          icon={LuCircleDashed}
        />
        <StatCard
          label="Completed"
          value={stats.done}
          hint={`${stats.completion}% completion rate`}
          tone="success"
          icon={LuCheckCircle}
        />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="card-surface p-5 sm:p-6">
            <CardHeader
              eyebrow="Today's focus"
              title="Up next"
              to="/today"
            />

            <TaskList
              tasks={focus}
              onEdit={openEdit}
              emptyTitle="A clear schedule"
              emptyDescription="Nothing is due today or in progress. Add a task or enjoy the quiet."
              emptyAction={
                <Button variant="soft" size="sm" onClick={openCreate}>
                  <LuPlus className="h-4 w-4" /> Add a task
                </Button>
              }
            />
          </div>

          <ActivityChart tasks={tasks} />
        </div>

        <aside className="space-y-6">
          <ProgressCard
            value={stats.completion}
            done={stats.done}
            doing={stats.doing}
            todo={stats.todo}
            total={stats.total}
          />

          <div className="card-surface p-5 sm:p-6">
            <CardHeader eyebrow="Plan ahead" title="Coming up" to="/upcoming" />

            <TaskList
              tasks={upcoming}
              onEdit={openEdit}
              emptyTitle="Nothing on the horizon"
              emptyDescription="No tasks are due in the coming days. Add one or pull something forward."
              emptyAction={
                <Button variant="soft" size="sm" onClick={openCreate}>
                  <LuPlus className="h-4 w-4" /> Add a task
                </Button>
              }
            />
          </div>
        </aside>
      </section>
    </div>
  );
}
