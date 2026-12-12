import { Link } from "react-router-dom";
import { LuArrowLeft, LuCheck, LuTrendingUp } from "react-icons/lu";
import { Logo } from "../ui/Logo";
import { BRAND } from "../../lib/constants";
import { cn } from "../../lib/utils";

const PREVIEW = [
  { title: "Finalize Q3 roadmap", meta: "On Process", dot: "bg-warning", done: false },
  { title: "Review landing copy", meta: "On Review", dot: "bg-violet", done: false },
  { title: "Set up analytics events", meta: "Completed", dot: "bg-success", done: true },
];

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-6 px-5 py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8 lg:py-8">
        <aside className="relative hidden overflow-hidden rounded-3xl border border-border bg-surface p-10 shadow-soft lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="pointer-events-none absolute inset-0 dotted-grid opacity-40" aria-hidden="true" />

          <div className="relative">
            <Link to="/" className="focus-ring inline-flex rounded-lg">
              <Logo size={38} />
            </Link>
            <p className="mt-8 max-w-sm font-display text-[2rem] font-bold leading-[1.12] tracking-tightest text-balance text-ink xl:text-[2.3rem]">
              A clearer way to plan, focus, and ship.
            </p>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted">
              Everything your team needs to move work forward — organized in one calm,
              connected workspace.
            </p>
          </div>

          <div className="relative mt-8 rounded-2xl border border-border bg-surface-2 p-3 shadow-soft">
            <div className="flex items-center gap-1.5 px-1 pb-2.5">
              <span className="h-2 w-2 rounded-full bg-danger/60" />
              <span className="h-2 w-2 rounded-full bg-warning/60" />
              <span className="h-2 w-2 rounded-full bg-success/60" />
              <span className="ml-2 h-1.5 w-20 rounded-full bg-border" />
            </div>

            <div className="space-y-1.5 rounded-xl border border-border bg-surface p-2.5">
              {PREVIEW.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5"
                >
                  <span
                    className={cn(
                      "grid h-4 w-4 shrink-0 place-items-center rounded border",
                      item.done
                        ? "border-primary bg-primary text-white"
                        : "border-border-strong bg-surface text-transparent"
                    )}
                  >
                    <LuCheck className="h-2.5 w-2.5" strokeWidth={3.2} />
                  </span>
                  <span
                    className={cn(
                      "flex-1 truncate text-[11.5px] font-medium",
                      item.done ? "text-subtle line-through" : "text-ink"
                    )}
                  >
                    {item.title}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-surface-3 px-1.5 py-0.5 text-[9.5px] font-semibold text-muted">
                    <span className={cn("h-1.5 w-1.5 rounded-full", item.dot)} />
                    {item.meta}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2 flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5">
              <div className="flex-1">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-subtle">
                  Weekly progress
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full w-[72%] rounded-full bg-primary" />
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary">
                <LuTrendingUp className="h-3.5 w-3.5" /> 72%
              </span>
            </div>
          </div>

          <ul className="relative mt-8 space-y-2.5 text-[12.5px] text-muted">
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              One workspace for tasks, priorities, and progress.
            </li>
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Clear status you can feel — not just a list you tick.
            </li>
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-violet" />
              Set up in seconds. No tutorials, no clutter.
            </li>
          </ul>

          <p className="relative mt-8 text-[10.5px] text-subtle">
            © {new Date().getFullYear()} {BRAND.name}. Built for focused teams.
          </p>
        </aside>

        <main className="flex flex-col justify-center px-1 py-6 sm:px-4">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="focus-ring inline-flex rounded-lg">
              <Logo size={32} />
            </Link>
            <Link
              to="/"
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12.5px] font-medium text-muted transition-colors hover:text-ink"
            >
              <LuArrowLeft className="h-4 w-4" /> Home
            </Link>
          </div>

          <div className="mx-auto w-full max-w-md animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
