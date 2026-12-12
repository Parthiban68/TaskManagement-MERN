export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="border-b border-border bg-surface">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-primary">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-0.5 truncate text-[20px] font-semibold leading-tight text-ink sm:text-[22px]">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 max-w-xl text-[12.5px] text-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
