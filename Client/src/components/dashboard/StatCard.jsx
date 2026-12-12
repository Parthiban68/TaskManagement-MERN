import { cn } from "../../lib/utils";

const TONES = {
  primary: { chip: "bg-primary-soft text-primary", dot: "bg-primary" },
  success: { chip: "bg-success-soft text-success", dot: "bg-success" },
  warning: { chip: "bg-warning-soft text-warning", dot: "bg-warning" },
  accent: { chip: "bg-accent-soft text-accent", dot: "bg-accent" },
  violet: { chip: "bg-violet-soft text-violet", dot: "bg-violet" },
  sky: { chip: "bg-sky-soft text-sky", dot: "bg-sky" },
};

export function StatCard({ label, value, hint, icon: Icon, tone = "primary" }) {
  const palette = TONES[tone] || TONES.primary;
  return (
    <div className="group card-surface relative flex flex-col gap-3 overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-semibold text-muted">{label}</p>
        {Icon && (
          <span
            className={cn(
              "grid h-8 w-8 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-105",
              palette.chip
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-[2rem] font-bold leading-none tracking-tight text-ink">
          {value}
        </p>
        {hint && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-subtle">
            <span className={cn("h-1.5 w-1.5 rounded-full", palette.dot)} />
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
