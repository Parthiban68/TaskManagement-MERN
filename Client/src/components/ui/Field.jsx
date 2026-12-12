import { cn } from "../../lib/utils";

export function Field({
  label,
  icon: Icon,
  error,
  hint,
  trailing,
  className,
  id,
  ...inputProps
}) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-muted"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        )}
        <input
          id={id}
          className={cn(
            "h-11 w-full rounded-xl border bg-surface px-3 text-sm text-ink transition-colors placeholder:text-subtle focus:outline-none focus:ring-2",
            Icon && "pl-10",
            trailing && "pr-11",
            error
              ? "border-danger/60 focus:border-danger/60 focus:ring-danger/15"
              : "border-border hover:border-border-strong focus:border-primary/50 focus:ring-primary/15",
            className
          )}
          aria-invalid={!!error}
          {...inputProps}
        />
        {trailing && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
