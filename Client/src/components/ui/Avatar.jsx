import { cn, initials } from "../../lib/utils";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

export function Avatar({ name = "", size = "md", className }) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full primary-gradient font-semibold uppercase tracking-wide text-white shadow-soft ring-2 ring-surface",
        SIZES[size] || SIZES.md,
        className
      )}
      aria-hidden="true"
      title={name}
    >
      {initials(name)}
    </span>
  );
}
