import { LuSearch, LuX, LuFlag, LuChevronDown, LuSlidersHorizontal, LuCircleDashed } from "react-icons/lu";
import { PRIORITIES, PRIORITY_ORDER, SORT_OPTIONS, STATUSES, STATUS_ORDER } from "../../lib/constants";
import { cn } from "../../lib/utils";

function FilterSelect({ icon: Icon, value, onChange, options, label }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface pl-9 pr-8 text-[12.5px] font-medium text-ink transition-colors hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <LuChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
    </div>
  );
}

export function TaskToolbar({
  query,
  onQuery,
  priority,
  onPriority,
  status,
  onStatus,
  showStatus = false,
  sort,
  onSort,
  resultCount,
  onReset,
  hasFilters,
}) {
  const priorityOptions = [
    { value: "all", label: "All priorities" },
    ...PRIORITY_ORDER.map((key) => ({
      value: key,
      label: PRIORITIES[key].label,
    })),
  ];

  const statusOptions = [
    { value: "all", label: "Any status" },
    ...STATUS_ORDER.map((key) => ({
      value: key,
      label: STATUSES[key].label,
    })),
  ];

  return (
    <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
      <div className="relative w-full xl:max-w-sm">
        <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Filter tasks by name or label…"
          className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-9 text-[13px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          aria-label="Filter tasks"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQuery("")}
            className="focus-ring absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-subtle hover:bg-surface-2 hover:text-ink"
            aria-label="Clear filter"
          >
            <LuX className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          icon={LuFlag}
          value={priority}
          onChange={onPriority}
          options={priorityOptions}
          label="Filter by priority"
        />
        {showStatus && (
          <FilterSelect
            icon={LuCircleDashed}
            value={status}
            onChange={onStatus}
            options={statusOptions}
            label="Filter by status"
          />
        )}
        <FilterSelect
          icon={LuSlidersHorizontal}
          value={sort}
          onChange={onSort}
          options={SORT_OPTIONS}
          label="Sort tasks"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className={cn(
              "h-9 rounded-xl px-3 text-[12.5px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            )}
          >
            Reset
          </button>
        )}
        {typeof resultCount === "number" && (
          <span className="ml-0.5 hidden rounded-lg bg-surface-2 px-2.5 py-1.5 text-[12px] font-semibold text-subtle sm:inline">
            {resultCount} {resultCount === 1 ? "task" : "tasks"}
          </span>
        )}
      </div>
    </div>
  );
}
