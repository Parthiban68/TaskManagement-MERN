import { useMemo, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuPlus } from "react-icons/lu";
import { STATUSES } from "../../lib/constants";
import { toDateInput } from "../../lib/date";
import { cn } from "../../lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthLabel(date) {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function dateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function CalendarView({ tasks, onOpen, onCreate }) {
  const today = new Date();
  const [cursor, setCursor] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const todayKey = toDateInput(today);

  const byDay = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (!task.due) return;
      if (!map[task.due]) map[task.due] = [];
      map[task.due].push(task);
    });
    return map;
  }, [tasks]);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      if (dayNumber < 1 || dayNumber > daysInMonth) {
        return { inMonth: false, key: `pad-${index}`, day: null, dateKey: null };
      }
      return {
        inMonth: true,
        key: dateKey(year, month, dayNumber),
        day: dayNumber,
        dateKey: dateKey(year, month, dayNumber),
      };
    });
  }, [cursor]);

  const shift = (delta) => {
    setCursor(
      (current) => new Date(current.getFullYear(), current.getMonth() + delta, 1)
    );
  };

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-3">
        <div>
          <h3 className="text-[14px] font-semibold text-ink">{monthLabel(cursor)}</h3>
          <p className="text-[11px] text-muted">
            {tasks.length} tasks in this project
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="focus-ring h-8 rounded-lg border border-border px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shift(-1)}
            className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            aria-label="Previous month"
          >
            <LuChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            aria-label="Next month"
          >
            <LuChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-7 border-b border-border bg-surface-2/60">
            {WEEKDAYS.map((label) => (
              <div
                key={label}
                className="px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell) => {
              if (!cell.inMonth) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[112px] border-b border-r border-border/60 bg-surface-2/40 last:border-r-0"
                  />
                );
              }
              const dayTasks = byDay[cell.dateKey] || [];
              const isToday = cell.dateKey === todayKey;
              return (
                <div
                  key={cell.key}
                  onClick={() => onCreate?.(cell.dateKey)}
                  className={cn(
                    "group min-h-[112px] cursor-pointer border-b border-r border-border/60 p-1.5 transition-colors hover:bg-surface-2",
                    isToday && "bg-primary-soft/30"
                  )}
                  role="button"
                  tabIndex={0}
                  aria-label={`Add task on ${cell.dateKey}`}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") onCreate?.(cell.dateKey);
                  }}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={cn(
                        "grid h-5 w-5 place-items-center rounded-full text-[10.5px] font-semibold",
                        isToday
                          ? "bg-primary text-white"
                          : "text-muted group-hover:text-ink"
                      )}
                    >
                      {cell.day}
                    </span>
                    <LuPlus className="h-3 w-3 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>

                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((task) => {
                      const meta = STATUSES[task.status];
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onOpen(task);
                          }}
                          className={cn(
                            "flex w-full items-center gap-1 rounded px-1 py-0.5 text-left transition-colors hover:brightness-[0.97]",
                            meta.soft
                          )}
                          title={task.title}
                        >
                          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", meta.dot)} />
                          <span
                            className={cn(
                              "truncate text-[10px] font-medium",
                              meta.text
                            )}
                          >
                            {task.title}
                          </span>
                        </button>
                      );
                    })}
                    {dayTasks.length > 3 && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpen(dayTasks[3]);
                        }}
                        className="px-1 text-[9.5px] font-semibold text-muted hover:text-ink"
                      >
                        +{dayTasks.length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
