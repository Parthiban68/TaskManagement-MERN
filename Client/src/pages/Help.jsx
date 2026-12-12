import { useMemo, useState } from "react";
import {
  LuChevronDown,
  LuHelpCircle,
  LuMail,
  LuKeyboard,
  LuBookOpen,
  LuMessageSquare,
} from "react-icons/lu";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";

const FAQS = [
  {
    q: "Where is my data stored?",
    a: "Everything you create lives in this browser's local storage. No account data leaves your device, and the same workspace is restored next time you sign in.",
  },
  {
    q: "How do I move a task between stages?",
    a: "On the Kanban view, drag a card from one column to another. On the List view, open the task and change its status, or use the card menu on the board.",
  },
  {
    q: "What do the statuses mean?",
    a: "To Do is queued work, On Process is in flight, On Review is waiting for feedback, and Completed is done. Each stage has its own color across every view.",
  },
  {
    q: "Can I attach files to a task?",
    a: "Yes. Open a task and use the Attachments section, or add files while creating one. Attachments are capped at 2 MB each in this demo.",
  },
  {
    q: "How do subtasks and progress work?",
    a: "Add subtasks from the task drawer, then check them off. The card progress bar and the drawer summary update automatically.",
  },
];

const SHORTCUTS = [
  { keys: ["N"], label: "Create a new task" },
  { keys: ["Esc"], label: "Close the task drawer or modal" },
  { keys: ["Ctrl", "Enter"], label: "Post a comment" },
];

export default function Help() {
  const toast = useToast();
  const [openId, setOpenId] = useState(FAQS[0].q);
  const [query, setQuery] = useState("");

  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter((item) =>
      `${item.q} ${item.a}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="min-h-full">
      <PageHeader
        eyebrow="General"
        title="Help Center"
        description="Short answers to the questions that come up most often."
        actions={
          <Button
            size="sm"
            onClick={() =>
              toast.info(
                "Support is not connected in this demo, but your feedback is noted.",
                "Contact support"
              )
            }
          >
            <LuMail className="h-3.5 w-3.5" /> Contact support
          </Button>
        }
      />

      <div className="px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              {
                icon: LuBookOpen,
                title: "Getting started",
                text: "Set up your first project and invite the team.",
              },
              {
                icon: LuMessageSquare,
                title: "Ask the community",
                text: "Share tips and workflows with other teams.",
              },
              {
                icon: LuKeyboard,
                title: "Keyboard shortcuts",
                text: "Move faster with a few simple keys.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-border bg-surface p-3"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-[12.5px] font-semibold text-ink">
                    {card.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    {card.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <LuHelpCircle className="h-4 w-4 text-primary" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">
                  Frequently asked
                </p>
              </div>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search help…"
                aria-label="Search help"
                className="h-8 w-full rounded-lg border border-border bg-surface px-2.5 text-[12px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15 sm:max-w-[220px]"
              />
            </div>

            <ul className="divide-y divide-border">
              {faqs.map((item) => {
                const open = openId === item.q;
                return (
                  <li key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : item.q)}
                      className="focus-ring flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-surface-2"
                      aria-expanded={open}
                    >
                      <span className="flex-1 text-[12.5px] font-medium text-ink">
                        {item.q}
                      </span>
                      <LuChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-subtle transition-transform",
                          open && "rotate-180"
                        )}
                      />
                    </button>
                    {open && (
                      <p className="animate-fade-in px-4 pb-3 text-[11.5px] leading-relaxed text-muted">
                        {item.a}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>

            {faqs.length === 0 && (
              <div className="px-4 py-12 text-center">
                <p className="text-[13px] font-semibold text-ink">
                  No results for “{query}”
                </p>
                <p className="mt-0.5 text-[12px] text-muted">
                  Try a shorter phrase or contact support.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2">
              <LuKeyboard className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold text-ink">
                Keyboard shortcuts
              </h2>
            </div>
            <ul className="mt-2 divide-y divide-border">
              {SHORTCUTS.map((shortcut) => (
                <li
                  key={shortcut.label}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <span className="text-[11.5px] text-muted">
                    {shortcut.label}
                  </span>
                  <span className="flex items-center gap-1">
                    {shortcut.keys.map((key) => (
                      <kbd
                        key={key}
                        className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-ink"
                      >
                        {key}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
