import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LuX,
  LuStar,
  LuPencil,
  LuCalendarDays,
  LuFlag,
  LuFolderKanban,
  LuPaperclip,
  LuDownload,
  LuTrash2,
  LuPlus,
  LuCheck,
  LuMessageCircle,
  LuActivity,
  LuListChecks,
} from "react-icons/lu";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";
import {
  MEMBERS,
  PRIORITIES,
  getProject,
  STATUSES,
  STATUS_ORDER,
} from "../../lib/constants";
import { dueMeta, formatShortDate, relativeCreated } from "../../lib/date";
import {
  cn,
  formatBytes,
  readFileAsDataUrl,
  taskProgress,
  uid,
} from "../../lib/utils";

const TABS = [
  { key: "tasks", label: "Tasks", icon: LuListChecks },
  { key: "activities", label: "Activities", icon: LuActivity },
  { key: "comments", label: "Comments", icon: LuMessageCircle },
];

const DUE_TONES = {
  danger: "text-danger",
  warning: "text-warning",
  primary: "text-primary",
  muted: "text-muted",
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;

function MetaItem({ icon: Icon, label, children }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 px-2.5 py-2">
      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <div className="mt-1 text-[12px] font-medium text-ink">{children}</div>
    </div>
  );
}

function EmptyTab({ icon: Icon, title, hint }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-border bg-surface-2/60 px-4 py-8 text-center">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-surface text-subtle">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-2 text-[12.5px] font-semibold text-ink">{title}</p>
      <p className="mt-0.5 text-[11.5px] text-muted">{hint}</p>
    </div>
  );
}

export function TaskDrawer({ task, open, onClose, onEdit }) {
  const {
    addComment,
    addSubtask,
    toggleSubtask,
    toggleImportant,
    addAttachments,
    removeAttachment,
  } = useTasks();
  const toast = useToast();
  const [tab, setTab] = useState("tasks");
  const [commentDraft, setCommentDraft] = useState("");
  const [subtaskDraft, setSubtaskDraft] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    setTab("tasks");
    setCommentDraft("");
    setSubtaskDraft("");
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, task?.id, onClose]);

  if (!open || !task) return null;

  const statusMeta = STATUSES[task.status] || STATUSES.todo;
  const priorityMeta = PRIORITIES[task.priority] || PRIORITIES.medium;
  const due = dueMeta(task.due, task.status);
  const project = getProject(task.project);
  const progress = taskProgress(task);
  const subtasks = task.subtasks || [];
  const comments = task.comments || [];
  const activities = task.activities || [];
  const attachments = task.attachments || [];
  const openComments = (task.status === "review" ? 1 : 0) + comments.length;

  const postComment = (event) => {
    event.preventDefault();
    const value = commentDraft.trim();
    if (!value) return;
    addComment(task.id, value);
    setCommentDraft("");
    toast.success("Comment added.", "Discussion updated");
  };

  const postSubtask = (event) => {
    event.preventDefault();
    const value = subtaskDraft.trim();
    if (!value) return;
    addSubtask(task.id, value);
    setSubtaskDraft("");
  };

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    const oversized = files.find((file) => file.size > MAX_FILE_SIZE);
    if (oversized) {
      toast.error(
        `${oversized.name} exceeds the 2 MB limit for this demo.`,
        "Attachment too large"
      );
      return;
    }
    try {
      const next = await Promise.all(
        files.map(async (file) => ({
          id: uid("file"),
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: await readFileAsDataUrl(file),
        }))
      );
      addAttachments(task.id, next);
      toast.success(
        next.length === 1 ? "Attachment added." : `${next.length} attachments added.`,
        "Files"
      );
    } catch {
      toast.error("We couldn't read that file. Please try again.", "Upload failed");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div
        className="absolute inset-0 animate-fade-in bg-ink/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Task details: ${task.title}`}
        className="absolute inset-y-0 right-0 flex w-full animate-slide-in-right flex-col border-l border-border bg-surface shadow-pop sm:max-w-[440px]"
      >
        <div className="flex items-start gap-2 border-b border-border px-4 py-3">
          <span
            className={cn(
              "mt-0.5 inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
              statusMeta.soft,
              statusMeta.text
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
            {statusMeta.label}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10.5px] font-medium text-subtle">
              {project.name}
            </p>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => toggleImportant(task.id)}
              className={cn(
                "focus-ring grid h-8 w-8 place-items-center rounded-lg transition-colors",
                task.important
                  ? "text-accent hover:bg-accent-soft"
                  : "text-subtle hover:bg-surface-3 hover:text-ink"
              )}
              aria-pressed={!!task.important}
              aria-label={task.important ? "Remove from important" : "Mark as important"}
              title="Favorite"
            >
              <LuStar className={cn("h-4 w-4", task.important && "fill-accent")} />
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(task)}
              className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
              aria-label="Edit task"
              title="Edit task"
            >
              <LuPencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
              aria-label="Close task details"
              title="Close"
            >
              <LuX className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="px-4 pt-4">
            <h2 className="text-[18px] font-semibold leading-snug text-ink">
              {task.title}
            </h2>
            {task.milestone && (
              <p className="mt-1 inline-flex items-center gap-1 rounded bg-surface-3 px-1.5 py-0.5 text-[10.5px] font-medium text-muted">
                <LuFlag className="h-3 w-3" />
                {task.milestone}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              <MetaItem icon={LuFlag} label="Priority">
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn("h-1.5 w-1.5 rounded-full", priorityMeta.dot)} />
                  <span className={priorityMeta.text}>{priorityMeta.label}</span>
                </span>
              </MetaItem>
              <MetaItem icon={LuCalendarDays} label="Due date">
                {due ? (
                  <span className={cn(DUE_TONES[due.tone], "font-semibold")}>
                    {due.label}
                  </span>
                ) : (
                  <span className="text-subtle">Not set</span>
                )}
              </MetaItem>
              <MetaItem icon={LuFolderKanban} label="Project">
                <span className="line-clamp-1">{project.name}</span>
              </MetaItem>
              <MetaItem icon={LuPaperclip} label="Files">
                <span className="tabular-nums">{attachments.length} attached</span>
              </MetaItem>
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Assignees
              </p>
              {task.assignees?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {task.assignees.map((person) => {
                    const member = MEMBERS.find((m) => m.id === person.id);
                    return (
                      <span
                        key={person.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 py-0.5 pl-0.5 pr-2 text-[11.5px] font-medium text-ink"
                      >
                        <Avatar name={person.name} size="xs" className="h-5 w-5 text-[8px] ring-0" />
                        {person.name}
                        {member?.role && (
                          <span className="hidden text-[10px] font-normal text-subtle sm:inline">
                            · {member.role}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11.5px] text-subtle">Unassigned</p>
              )}
            </div>

            {task.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {task.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-surface-3 px-1.5 py-0.5 text-[10.5px] font-medium text-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4">
              <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                Description
              </p>
              <p className="whitespace-pre-wrap rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                {task.notes?.trim() || (
                  <span className="text-subtle">No description provided.</span>
                )}
              </p>
            </div>

            {progress.total > 0 && (
              <div className="mt-4 rounded-lg border border-border bg-surface-2 px-3 py-2.5">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className="text-muted">Subtasks completed</span>
                  <span className="tabular-nums text-ink">
                    {progress.done}/{progress.total} · {progress.percent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className={cn("h-full rounded-full transition-all", statusMeta.bar)}
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle">
                  Attachments
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="focus-ring inline-flex items-center gap-1 rounded text-[11px] font-semibold text-primary hover:text-primary-hover"
                >
                  <LuPlus className="h-3 w-3" /> Add
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFiles}
                />
              </div>
              {attachments.length ? (
                <ul className="space-y-1.5">
                  {attachments.map((attachment) => (
                    <li
                      key={attachment.id}
                      className="group flex items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1.5"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                        <LuPaperclip className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-medium text-ink">
                          {attachment.name}
                        </p>
                        <p className="text-[10px] text-subtle">
                          {formatBytes(attachment.size)}
                        </p>
                      </div>
                      {attachment.dataUrl ? (
                        <a
                          href={attachment.dataUrl}
                          download={attachment.name}
                          className="focus-ring grid h-7 w-7 shrink-0 place-items-center rounded-md text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
                          aria-label={`Download ${attachment.name}`}
                          title="Download"
                        >
                          <LuDownload className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeAttachment(task.id, attachment.id)}
                        className="focus-ring grid h-7 w-7 shrink-0 place-items-center rounded-md text-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                        aria-label={`Remove ${attachment.name}`}
                        title="Remove"
                      >
                        <LuTrash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="focus-ring flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-surface-2/60 px-3 py-3 text-[11.5px] font-medium text-muted transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <LuPaperclip className="h-3.5 w-3.5" />
                  Attach a file (max 2 MB)
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 border-b border-border px-4">
            {TABS.map((item) => {
              const active = tab === item.key;
              const count =
                item.key === "comments"
                  ? comments.length
                  : item.key === "tasks"
                  ? subtasks.length
                  : activities.length;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cn(
                    "focus-ring relative flex items-center gap-1.5 whitespace-nowrap border-b-2 pb-2 pt-1 text-[12px] font-medium transition-colors",
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted hover:text-ink"
                  )}
                  aria-pressed={active}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded px-1 py-px text-[10px] font-semibold tabular-nums",
                      active ? "bg-primary-soft text-primary" : "bg-surface-3 text-subtle"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="px-4 py-3">
            {tab === "tasks" && (
              <div className="space-y-2">
                {subtasks.length ? (
                  <ul className="space-y-1">
                    {subtasks.map((subtask) => (
                      <li key={subtask.id}>
                        <button
                          type="button"
                          onClick={() => toggleSubtask(task.id, subtask.id)}
                          className="group flex w-full items-start gap-2 rounded-md px-1 py-1.5 text-left transition-colors hover:bg-surface-2"
                          aria-pressed={subtask.done}
                        >
                          <span
                            className={cn(
                              "mt-px grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors",
                              subtask.done
                                ? "border-primary bg-primary text-white"
                                : "border-border-strong bg-surface text-transparent group-hover:border-primary/50"
                            )}
                          >
                            <LuCheck className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          <span
                            className={cn(
                              "text-[12px] leading-relaxed",
                              subtask.done
                                ? "text-subtle line-through"
                                : "text-ink"
                            )}
                          >
                            {subtask.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyTab
                    icon={LuListChecks}
                    title="No subtasks yet"
                    hint="Break this task into smaller steps."
                  />
                )}

                <form onSubmit={postSubtask} className="flex items-center gap-1.5 pt-1">
                  <input
                    value={subtaskDraft}
                    onChange={(event) => setSubtaskDraft(event.target.value)}
                    placeholder="Add a subtask…"
                    aria-label="New subtask"
                    className="h-8 flex-1 rounded-lg border border-border bg-surface-2 px-2.5 text-[12px] text-ink transition-colors placeholder:text-subtle focus:border-primary/50 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-8 px-2.5"
                    disabled={!subtaskDraft.trim()}
                  >
                    <LuPlus className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            )}

            {tab === "activities" && (
              <div>
                {activities.length ? (
                  <ul className="space-y-3">
                    {activities.map((activity) => (
                      <li key={activity.id} className="flex items-start gap-2">
                        <Avatar
                          name={activity.actorName}
                          size="xs"
                          className="h-6 w-6 text-[8px] ring-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] leading-snug text-ink-soft">
                            <span className="font-semibold text-ink">
                              {activity.actorName}
                            </span>{" "}
                            {activity.message}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-subtle">
                            {relativeCreated(activity.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyTab
                    icon={LuActivity}
                    title="No activity yet"
                    hint="Changes to this task will show up here."
                  />
                )}
              </div>
            )}

            {tab === "comments" && (
              <div className="space-y-3">
                {comments.length ? (
                  <ul className="space-y-3">
                    {comments.map((comment) => (
                      <li key={comment.id} className="flex items-start gap-2">
                        <Avatar
                          name={comment.authorName}
                          size="xs"
                          className="h-6 w-6 text-[8px] ring-0"
                        />
                        <div className="min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-2.5 py-2">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate text-[11.5px] font-semibold text-ink">
                              {comment.authorName}
                            </p>
                            <span className="shrink-0 text-[10px] text-subtle">
                              {relativeCreated(comment.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-ink-soft">
                            {comment.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyTab
                    icon={LuMessageCircle}
                    title="No comments yet"
                    hint={`Start the conversation${openComments ? "" : " about this task"}.`}
                  />
                )}

                <form onSubmit={postComment} className="space-y-1.5">
                  <textarea
                    value={commentDraft}
                    onChange={(event) => setCommentDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                        postComment(event);
                      }
                    }}
                    rows={2}
                    placeholder="Write a comment… (Ctrl + Enter to post)"
                    aria-label="New comment"
                    className="w-full resize-none rounded-lg border border-border bg-surface-2 px-2.5 py-2 text-[12px] text-ink transition-colors placeholder:text-subtle focus:border-primary/50 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8"
                      disabled={!commentDraft.trim()}
                    >
                      Comment
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <div className="px-4 pb-4">
            <p className="text-[10px] text-subtle">
              Created {formatShortDate(task.createdAt?.slice(0, 10)) || "recently"} ·{" "}
              {STATUS_ORDER.indexOf(task.status) + 1} of {STATUS_ORDER.length} stages
            </p>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
