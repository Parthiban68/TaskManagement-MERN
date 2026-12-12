import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  LuAlertTriangle,
  LuEye,
  LuCalendarClock,
  LuMessageCircle,
  LuCheckCheck,
  LuInbox,
} from "react-icons/lu";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { useTasks } from "../context/TaskContext";
import { useToast } from "../context/ToastContext";
import { getProject } from "../lib/constants";
import { dueMeta, isOverdue, isToday, relativeCreated } from "../lib/date";
import { readStore, writeStore } from "../lib/storage";
import { cn } from "../lib/utils";

const READ_KEY = "inbox.read";

const ICONS = {
  overdue: { icon: LuAlertTriangle, chip: "bg-danger-soft text-danger" },
  review: { icon: LuEye, chip: "bg-violet-soft text-violet" },
  today: { icon: LuCalendarClock, chip: "bg-warning-soft text-warning" },
  comment: { icon: LuMessageCircle, chip: "bg-primary-soft text-primary" },
};

export default function Inbox() {
  const { tasks, ready } = useTasks();
  const { openTask } = useOutletContext();
  const toast = useToast();
  const [readIds, setReadIds] = useState(() => {
    const stored = readStore(READ_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const items = useMemo(() => {
    const list = [];
    tasks.forEach((task) => {
      const project = getProject(task.project);
      if (isOverdue(task.due, task.status)) {
        list.push({
          id: `overdue-${task.id}`,
          kind: "overdue",
          task,
          project,
          title: "Task is overdue",
          message: task.title,
          meta: dueMeta(task.due, task.status).label,
          timestamp: 3,
        });
      } else if (task.status === "review") {
        list.push({
          id: `review-${task.id}`,
          kind: "review",
          task,
          project,
          title: "Ready for review",
          message: task.title,
          meta: project.name,
          timestamp: 2,
        });
      } else if (task.status !== "done" && isToday(task.due)) {
        list.push({
          id: `today-${task.id}`,
          kind: "today",
          task,
          project,
          title: "Due today",
          message: task.title,
          meta: project.name,
          timestamp: 1,
        });
      }
      (task.comments || []).slice(-1).forEach((comment) => {
        list.push({
          id: `comment-${comment.id}`,
          kind: "comment",
          task,
          project,
          title: `${comment.authorName} commented`,
          message: comment.body,
          meta: relativeCreated(comment.createdAt),
          timestamp: new Date(comment.createdAt).getTime() || 0,
        });
      });
    });

    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [tasks]);

  const unread = items.filter((item) => !readIds.includes(item.id)).length;

  const markAllRead = () => {
    const ids = items.map((item) => item.id);
    setReadIds(ids);
    writeStore(READ_KEY, ids);
    toast.success("You're all caught up.", "Inbox cleared");
  };

  const open = (item) => {
    if (!readIds.includes(item.id)) {
      const next = [...readIds, item.id];
      setReadIds(next);
      writeStore(READ_KEY, next);
    }
    openTask(item.task);
  };

  return (
    <div className="min-h-full">
      <PageHeader
        eyebrow="General"
        title="Inbox"
        description="Reviews, deadlines, and conversations that need your attention."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={markAllRead}
            disabled={!items.length || unread === 0}
          >
            <LuCheckCheck className="h-3.5 w-3.5" /> Mark all read
          </Button>
        }
      />

      <div className="px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle">
              Notifications
            </p>
            <span className="rounded bg-surface-3 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-muted">
              {unread} unread
            </span>
          </div>

          {!ready ? (
            <div className="space-y-2 p-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="h-14 animate-pulse rounded-lg bg-surface-2" />
              ))}
            </div>
          ) : items.length ? (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const tone = ICONS[item.kind];
                const Icon = tone.icon;
                const isUnread = !readIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => open(item)}
                      className={cn(
                        "flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-2",
                        isUnread && "bg-primary-soft/20"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                          tone.chip
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-[12.5px] font-semibold text-ink">
                            {item.title}
                          </p>
                          {isUnread && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11.5px] text-muted">
                          {item.message}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-[10.5px] text-subtle">
                          <span className="truncate">{item.project.name}</span>
                          <span>·</span>
                          <span>{item.meta}</span>
                        </div>
                      </div>
                      <div className="hidden shrink-0 items-center -space-x-1.5 pt-1 sm:flex">
                        {(item.task.assignees || []).slice(0, 3).map((person) => (
                          <Avatar
                            key={person.id}
                            name={person.name}
                            size="xs"
                            className="h-6 w-6 text-[8px] ring-2 ring-surface"
                          />
                        ))}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid place-items-center px-4 py-16 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-surface-3 text-subtle">
                <LuInbox className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-ink">Inbox zero</p>
              <p className="mt-0.5 text-[12px] text-muted">
                New activity from your projects will land here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
