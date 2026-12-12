import { cn } from "../../lib/utils";

const VARIANTS = {
  primary:
    "bg-primary text-white shadow-soft hover:bg-primary-hover active:bg-primary-hover",
  secondary:
    "bg-surface text-ink border border-border hover:bg-surface-2 hover:border-border-strong",
  ghost: "text-muted hover:bg-surface-3 hover:text-ink",
  danger:
    "bg-danger text-white shadow-soft hover:brightness-95 active:brightness-95",
  accent:
    "bg-accent text-white shadow-soft hover:brightness-95 active:brightness-95",
  soft: "bg-primary-soft text-primary hover:bg-primary/10",
};

const SIZES = {
  sm: "h-9 px-3.5 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-[15px] gap-2",
  icon: "h-10 w-10 p-0",
  "icon-sm": "h-8 w-8 p-0",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  leftIcon,
  rightIcon,
  loading = false,
  fullWidth = false,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "focus-ring inline-flex select-none items-center justify-center rounded-xl font-semibold transition-all duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        fullWidth && "w-full",
        className
      )}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
