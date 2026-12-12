import { useMemo } from "react";
import { LuTrendingUp } from "react-icons/lu";
import { cn } from "../../lib/utils";

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ActivityChart({ tasks }) {
  const { days, total } = useMemo(() => {
    const completedByDay = {};
    tasks.forEach((task) => {
      if (!task.completedAt) return;
      const date = new Date(task.completedAt);
      if (Number.isNaN(date.getTime())) return;
      const key = dayKey(date);
      completedByDay[key] = (completedByDay[key] || 0) + 1;
    });

    const list = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const key = dayKey(date);
      return {
        key,
        label: date.toLocaleDateString("en-US", { weekday: "narrow" }),
        full: date.toLocaleDateString("en-US", { weekday: "long" }),
        count: completedByDay[key] || 0,
        isToday: i === 6,
      };
    });

    return {
      days: list,
      total: list.reduce((sum, day) => sum + day.count, 0),
    };
  }, [tasks]);

  const max = Math.max(...days.map((day) => day.count), 1);

  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-subtle">
            Weekly activity
          </p>
          <h3 className="mt-1 font-display text-[1.35rem] font-bold leading-tight tracking-tight text-ink">
            Completion rhythm
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-bold text-success">
          <LuTrendingUp className="h-3.5 w-3.5" />
          {total} this week
        </span>
      </div>

      <div className="flex h-36 items-end gap-2 sm:gap-3">
        {days.map((day) => {
          const height = day.count ? Math.max(14, (day.count / max) * 100) : 6;
          return (
            <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  title={`${day.count} completed on ${day.full}`}
                  className={cn(
                    "w-full max-w-[38px] rounded-lg transition-all duration-500 ease-smooth",
                    day.count
                      ? day.isToday
                        ? "primary-gradient shadow-soft"
                        : "bg-primary/25"
                      : "bg-surface-3"
                  )}
                  style={{ height: `${height}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-[10.5px] font-semibold",
                  day.isToday ? "text-primary" : "text-subtle"
                )}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
