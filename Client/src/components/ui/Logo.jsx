import { cn } from "../../lib/utils";
import { BRAND } from "../../lib/constants";

export function Logo({
  size = 38,
  withText = true,
  variant = "default",
  className,
  textClassName,
}) {
  const inverse = variant === "inverse";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative grid shrink-0 place-items-center rounded-lg shadow-soft",
          inverse
            ? "bg-white text-primary"
            : "bg-primary text-white"
        )}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          style={{ width: size * 0.62, height: size * 0.62 }}
        >
          <path
            d="M8 16.6l4.7 4.7L24 9.4"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-surface" />
      </span>
      {withText && (
        <span
          className={cn(
            "font-display text-[1.32rem] font-bold leading-none tracking-tightest",
            inverse ? "text-white" : "text-ink",
            textClassName
          )}
        >
          {BRAND.name}
        </span>
      )}
    </span>
  );
}
