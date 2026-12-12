import { useMemo, useState } from "react";
import { LuSearch, LuMail, LuUserPlus, LuArrowUpRight } from "react-icons/lu";
import { PageHeader } from "../components/layout/PageHeader";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { useTasks } from "../context/TaskContext";
import { useToast } from "../context/ToastContext";
import { MEMBERS, WORKSPACE } from "../lib/constants";
import { cn } from "../lib/utils";

function emailFor(name) {
  return `${name.toLowerCase().split(" ")[0]}@grove.app`;
}

export default function Team() {
  const { tasks } = useTasks();
  const toast = useToast();
  const [query, setQuery] = useState("");

  const members = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEMBERS.map((member) => {
      const assigned = tasks.filter((task) =>
        (task.assignees || []).some((person) => person.id === member.id)
      );
      return {
        ...member,
        email: emailFor(member.name),
        assigned: assigned.length,
        active: assigned.filter((task) => task.status !== "done").length,
      };
    }).filter((member) =>
      q
        ? `${member.name} ${member.role}`.toLowerCase().includes(q)
        : true
    );
  }, [tasks, query]);

  const online = MEMBERS.filter((member) => member.online).length;

  return (
    <div className="min-h-full">
      <PageHeader
        eyebrow="General"
        title="Team Settings"
        description={`Manage the people in ${WORKSPACE.name} and keep work moving together.`}
        actions={
          <Button
            size="sm"
            onClick={() =>
              toast.success(
                "Invite links are ready to share from your workspace settings.",
                "Invite teammates"
              )
            }
          >
            <LuUserPlus className="h-3.5 w-3.5" /> Invite member
          </Button>
        }
      />

      <div className="px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Members
              </p>
              <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
                {MEMBERS.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Online now
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[20px] font-semibold tabular-nums text-ink">
                {online}
                <span className="h-2 w-2 rounded-full bg-success" />
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Workspace
              </p>
              <p className="mt-1 text-[20px] font-semibold text-ink">
                {WORKSPACE.plan}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">
                People
              </p>
              <div className="relative w-full sm:max-w-[220px]">
                <LuSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search people…"
                  aria-label="Search people"
                  className="h-8 w-full rounded-lg border border-border bg-surface pl-8 pr-2.5 text-[12px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>

            <ul className="divide-y divide-border">
              {members.map((member) => (
                <li
                  key={member.id}
                  className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="relative">
                      <Avatar name={member.name} size="md" className="h-9 w-9 text-[11px]" />
                      <span
                        className={cn(
                          "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface",
                          member.online ? "bg-success" : "bg-subtle"
                        )}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-ink">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {member.role} · {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle">
                        Active
                      </p>
                      <p className="text-[11.5px] font-medium tabular-nums text-ink">
                        {member.active} of {member.assigned}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(
                          `Messaging ${member.name} is not available in this demo workspace.`,
                          "Direct message"
                        )
                      }
                      className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                      aria-label={`Message ${member.name}`}
                      title="Message"
                    >
                      <LuMail className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(
                          `${member.name} has ${member.assigned} tasks assigned in this workspace.`,
                          "Member overview"
                        )
                      }
                      className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                      aria-label={`View ${member.name}'s work`}
                      title="View work"
                    >
                      <LuArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {members.length === 0 && (
              <div className="px-4 py-12 text-center">
                <p className="text-[13px] font-semibold text-ink">No people found</p>
                <p className="mt-0.5 text-[12px] text-muted">
                  Try a different name or role.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
