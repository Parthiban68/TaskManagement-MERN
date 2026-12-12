import { cn } from "../../lib/utils";

export function EmptyState({
  icon: Icon,
  title = "Nothing here — just peace and quiet",
  description = "When you're ready, a new task will find its home here.",
  action,
  className,
  compact = false,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-10" : "py-16",
        className
      )}
    >
      <div className="relative mb-4 grid h-14 w-14 place-items-center">
        <div className="absolute inset-0 rounded-xl border border-dashed border-border-strong" />
        <div className="absolute inset-1 rounded-lg bg-primary-soft/80" />
        <div className="relative grid h-10 w-10 place-items-center rounded-lg bg-primary text-white">
          {Icon ? <Icon className="h-5 w-5" /> : <span className="text-lg">✦</span>}
        </div>
      </div>

      <h3 className="text-[16px] font-semibold leading-tight text-ink">
        {title}
      </h3>
      <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-muted">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
