import { useState } from "react";
import {
  LuZap,
  LuArrowRight,
  LuPlus,
  LuCheck,
  LuListChecks,
  LuCalendarClock,
  LuUserPlus,
  LuRefreshCw,
} from "react-icons/lu";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { useToast } from "../context/ToastContext";
import { readStore, writeStore } from "../lib/storage";
import { cn } from "../lib/utils";

const RULES = [
  {
    id: "auto-review",
    icon: LuListChecks,
    title: "Send to review when subtasks finish",
    description:
      "When every subtask is checked off, move the task from On Process to On Review.",
    trigger: "All subtasks complete",
    action: "Status → On Review",
    enabled: true,
  },
  {
    id: "auto-due",
    icon: LuCalendarClock,
    title: "Flag overdue work",
    description:
      "Highlight tasks that pass their due date so the team can re-plan quickly.",
    trigger: "Due date passes",
    action: "Mark overdue",
    enabled: true,
  },
  {
    id: "auto-assign",
    icon: LuUserPlus,
    title: "Assign new tasks automatically",
    description:
      "Give every new task in Product Launch a default owner until it is picked up.",
    trigger: "Task created",
    action: "Assign owner",
    enabled: false,
  },
  {
    id: "auto-archive",
    icon: LuRefreshCw,
    title: "Archive finished work",
    description:
      "Keep the board calm by archiving tasks that have been completed for 14 days.",
    trigger: "Completed 14 days ago",
    action: "Archive task",
    enabled: false,
  },
];

const STORAGE_KEY = "automation.rules";

export default function Automation() {
  const toast = useToast();
  const [enabled, setEnabled] = useState(() => {
    const stored = readStore(STORAGE_KEY, null);
    if (stored && typeof stored === "object") return stored;
    return Object.fromEntries(RULES.map((rule) => [rule.id, rule.enabled]));
  });

  const toggle = (rule) => {
    const next = { ...enabled, [rule.id]: !enabled[rule.id] };
    setEnabled(next);
    writeStore(STORAGE_KEY, next);
    toast.success(
      `${rule.title} ${next[rule.id] ? "enabled" : "paused"}.`,
      "Automation"
    );
  };

  const activeCount = Object.values(enabled).filter(Boolean).length;

  return (
    <div className="min-h-full">
      <PageHeader
        eyebrow="General"
        title="Automation"
        description="Handle the repetitive parts of your workflow so the team can focus on the work."
        actions={
          <Button
            size="sm"
            onClick={() =>
              toast.info(
                "Custom rules are coming soon in this demo workspace.",
                "New automation"
              )
            }
          >
            <LuPlus className="h-3.5 w-3.5" /> New rule
          </Button>
        }
      />

      <div className="px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Active rules
              </p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
                {activeCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Available
              </p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
                {RULES.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Runs this week
              </p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
                {activeCount * 7}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <LuZap className="h-4 w-4 text-primary" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Workflow rules
              </p>
            </div>
            <ul className="divide-y divide-border">
              {RULES.map((rule) => {
                const Icon = rule.icon;
                const isOn = !!enabled[rule.id];
                return (
                  <li key={rule.id} className="flex items-start gap-3 px-3 py-3">
                    <span
                      className={cn(
                        "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                        isOn
                          ? "bg-primary-soft text-primary"
                          : "bg-surface-3 text-subtle"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-ink">
                        {rule.title}
                      </p>
                      <p className="mt-0.5 max-w-2xl text-[11.5px] leading-relaxed text-muted">
                        {rule.description}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="rounded bg-surface-3 px-1.5 py-0.5 font-medium text-muted">
                          When: {rule.trigger}
                        </span>
                        <LuArrowRight className="h-3 w-3 text-subtle" />
                        <span className="rounded bg-success-soft px-1.5 py-0.5 font-medium text-success">
                          Then: {rule.action}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(rule)}
                      role="switch"
                      aria-checked={isOn}
                      aria-label={`Toggle ${rule.title}`}
                      className={cn(
                        "focus-ring relative mt-1 h-5 w-9 shrink-0 rounded-full transition-colors",
                        isOn ? "bg-primary" : "bg-border-strong"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 grid h-4 w-4 place-items-center rounded-full bg-white shadow-soft transition-all",
                          isOn ? "left-[18px]" : "left-0.5"
                        )}
                      >
                        {isOn && <LuCheck className="h-2.5 w-2.5 text-primary" strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
