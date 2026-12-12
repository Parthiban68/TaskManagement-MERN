import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuPencil,
  LuPlusCircle,
  LuX,
  LuStar,
  LuPaperclip,
  LuPlus,
  LuTrash2,
  LuCheck,
} from "react-icons/lu";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";
import {
  DEFAULT_PROJECT,
  MEMBERS,
  PRIORITIES,
  PRIORITY_ORDER,
  STATUSES,
  STATUS_ORDER,
} from "../../lib/constants";
import {
  cn,
  formatBytes,
  labelTone,
  readFileAsDataUrl,
  uid,
} from "../../lib/utils";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const inputClass =
  "h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-[12.5px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15";

const labelClass =
  "mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle";

function emptyForm(defaults = {}) {
  return {
    title: "",
    notes: "",
    status: STATUSES[defaults.status] ? defaults.status : "todo",
    priority: PRIORITIES[defaults.priority] ? defaults.priority : "medium",
    due: defaults.due || "",
    important: false,
    tags: [],
    project: defaults.project || DEFAULT_PROJECT,
    assignees: [],
    milestone: "",
    attachments: [],
  };
}

function formFromTask(task) {
  return {
    title: task.title || "",
    notes: task.notes || "",
    status: task.status,
    priority: task.priority,
    due: task.due || "",
    important: !!task.important,
    tags: task.tags || [],
    project: task.project || DEFAULT_PROJECT,
    assignees: task.assignees || [],
    milestone: task.milestone || "",
    attachments: task.attachments || [],
  };
}

export function TaskModal({ open, task, defaults = {}, onClose }) {
  const { tasks, addTask, updateTask } = useTasks();
  const toast = useToast();
  const [form, setForm] = useState(() => emptyForm(defaults));
  const [tagDraft, setTagDraft] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    setTagDraft("");
    setForm(task ? formFromTask(task) : emptyForm(defaults));
  }, [open, task, defaults]);

  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  const tagSuggestions = useMemo(() => {
    const seen = new Set(form.tags.map((tag) => tag.toLowerCase()));
    const pool = new Set();
    tasks.forEach((item) => {
      (item.tags || []).forEach((tag) => {
        if (!seen.has(tag.toLowerCase())) pool.add(tag);
      });
    });
    return Array.from(pool).slice(0, 6);
  }, [tasks, form.tags]);

  const commitTag = () => {
    const value = tagDraft.trim().replace(/^#/, "");
    if (!value) return;
    if (!form.tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      set({ tags: [...form.tags, value] });
    }
    setTagDraft("");
  };

  const onTagKey = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commitTag();
    } else if (event.key === "Backspace" && !tagDraft && form.tags.length) {
      set({ tags: form.tags.slice(0, -1) });
    }
  };

  const removeTag = (tag) =>
    set({ tags: form.tags.filter((item) => item !== tag) });

  const addSuggestion = (tag) => {
    if (form.tags.some((item) => item.toLowerCase() === tag.toLowerCase())) return;
    set({ tags: [...form.tags, tag] });
  };

  const toggleAssignee = (person) => {
    const exists = form.assignees.some((item) => item.id === person.id);
    set({
      assignees: exists
        ? form.assignees.filter((item) => item.id !== person.id)
        : [...form.assignees, { id: person.id, name: person.name }],
    });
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
      set({ attachments: [...form.attachments, ...next] });
    } catch {
      toast.error("We couldn't read that file. Please try again.", "Upload failed");
    }
  };

  const removeAttachmentLocal = (id) =>
    set({ attachments: form.attachments.filter((item) => item.id !== id) });

  const submit = (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Give your task a title to continue.");
      return;
    }
    const pendingTag = tagDraft.trim().replace(/^#/, "");
    const tags =
      pendingTag &&
      !form.tags.some((tag) => tag.toLowerCase() === pendingTag.toLowerCase())
        ? [...form.tags, pendingTag]
        : form.tags;

    const payload = {
      ...form,
      title: form.title.trim(),
      notes: form.notes.trim(),
      due: form.due || null,
      milestone: form.milestone.trim(),
      tags,
    };

    if (task) {
      updateTask(task.id, payload);
      toast.success("Your changes are saved.", "Task updated");
    } else {
      addTask(payload);
      toast.success("Added to your workspace.", "Task created");
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="form"
      title={task ? "Edit task" : "Create task"}
      description={
        task
          ? "Update the details and keep your workspace current."
          : "Capture what needs doing — you can refine it later."
      }
      icon={task ? LuPencil : LuPlusCircle}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" size="sm">
            {task ? "Save changes" : "Create task"}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="space-y-3.5" noValidate>
        <div>
          <div className="flex items-center gap-1.5">
            <input
              autoFocus
              value={form.title}
              onChange={(event) => {
                set({ title: event.target.value });
                if (error) setError("");
              }}
              placeholder="Task name"
              className={cn(
                "h-10 w-full rounded-lg border bg-surface px-3 text-[14px] font-medium text-ink transition-colors placeholder:font-normal placeholder:text-subtle focus:outline-none focus:ring-2",
                error
                  ? "border-danger/60 focus:border-danger/60 focus:ring-danger/15"
                  : "border-border hover:border-border-strong focus:border-primary/50 focus:ring-primary/15"
              )}
              aria-label="Task name"
              aria-invalid={!!error}
            />
            <button
              type="button"
              onClick={() => set({ important: !form.important })}
              className={cn(
                "focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-lg border transition-colors",
                form.important
                  ? "border-accent/30 bg-accent-soft text-accent"
                  : "border-border text-subtle hover:bg-surface-2 hover:text-ink"
              )}
              aria-pressed={form.important}
              aria-label="Mark as important"
              title="Mark as important"
            >
              <LuStar className={cn("h-4 w-4", form.important && "fill-accent")} />
            </button>
          </div>
          {error && <p className="mt-1 text-[11px] text-danger">{error}</p>}
        </div>

        <div>
          <label htmlFor="task-notes" className={labelClass}>
            Description
          </label>
          <textarea
            id="task-notes"
            value={form.notes}
            onChange={(event) => set({ notes: event.target.value })}
            rows={3}
            placeholder="Add context, links, or acceptance criteria…"
            className="w-full resize-none rounded-lg border border-border bg-surface px-2.5 py-2 text-[12.5px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="task-status" className={labelClass}>
              Status
            </label>
            <select
              id="task-status"
              value={form.status}
              onChange={(event) => set({ status: event.target.value })}
              className={inputClass}
            >
              {STATUS_ORDER.map((key) => (
                <option key={key} value={key}>
                  {STATUSES[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="task-due" className={labelClass}>
              Due date
            </label>
            <input
              id="task-due"
              type="date"
              value={form.due || ""}
              onChange={(event) => set({ due: event.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <span className={labelClass}>Priority</span>
          <div className="grid grid-cols-4 gap-1.5">
            {PRIORITY_ORDER.map((key) => {
              const priority = PRIORITIES[key];
              const active = form.priority === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => set({ priority: key })}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[11px] font-medium transition-colors",
                    active
                      ? cn(priority.soft, priority.text, priority.border)
                      : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-ink"
                  )}
                  aria-pressed={active}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
                  {priority.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className={labelClass}>Assignees</span>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {MEMBERS.map((person) => {
              const active = form.assignees.some((item) => item.id === person.id);
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => toggleAssignee(person)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors",
                    active
                      ? "border-primary/40 bg-primary-soft"
                      : "border-border bg-surface hover:bg-surface-2"
                  )}
                  aria-pressed={active}
                >
                  <Avatar
                    name={person.name}
                    size="xs"
                    className="h-6 w-6 text-[8px] ring-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-medium text-ink">
                      {person.name}
                    </span>
                    <span className="block truncate text-[10px] text-subtle">
                      {person.role}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors",
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-border-strong bg-surface text-transparent"
                    )}
                  >
                    <LuCheck className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="task-milestone" className={labelClass}>
            Milestone
          </label>
          <input
            id="task-milestone"
            value={form.milestone}
            onChange={(event) => set({ milestone: event.target.value })}
            placeholder="e.g. Q3 planning"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="task-tag-input" className={labelClass}>
            Tags
          </label>
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface px-2 py-1.5 transition-colors focus-within:border-primary/45">
            {form.tags.map((tag) => {
              const tone = labelTone(tag);
              return (
                <span
                  key={tag}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-semibold",
                    tone.chip
                  )}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="rounded-sm opacity-70 transition-opacity hover:opacity-100"
                    aria-label={`Remove ${tag} tag`}
                  >
                    <LuX className="h-2.5 w-2.5" />
                  </button>
                </span>
              );
            })}
            <input
              id="task-tag-input"
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={onTagKey}
              onBlur={commitTag}
              placeholder={form.tags.length ? "Add another…" : "Design, Work…"}
              className="min-w-[6rem] flex-1 bg-transparent px-0.5 py-0.5 text-[12px] text-ink placeholder:text-subtle focus:outline-none"
            />
          </div>
          {tagSuggestions.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <span className="text-[10px] text-subtle">Suggestions:</span>
              {tagSuggestions.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addSuggestion(tag)}
                  className="rounded bg-surface-3 px-1.5 py-0.5 text-[10.5px] font-medium text-muted transition-colors hover:bg-primary-soft hover:text-primary"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className={labelClass}>Attachments</span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="focus-ring mb-1 inline-flex items-center gap-1 rounded text-[11px] font-semibold text-primary hover:text-primary-hover"
            >
              <LuPlus className="h-3 w-3" /> Add file
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
          </div>
          {form.attachments.length ? (
            <ul className="space-y-1">
              {form.attachments.map((attachment) => (
                <li
                  key={attachment.id}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1.5"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                    <LuPaperclip className="h-3 w-3" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink">
                    {attachment.name}
                  </span>
                  <span className="shrink-0 text-[10px] tabular-nums text-subtle">
                    {formatBytes(attachment.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachmentLocal(attachment.id)}
                    className="focus-ring grid h-6 w-6 shrink-0 place-items-center rounded text-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                    aria-label={`Remove ${attachment.name}`}
                  >
                    <LuTrash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="focus-ring flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-surface-2/60 px-3 py-2.5 text-[11.5px] font-medium text-muted transition-colors hover:border-primary/40 hover:text-primary"
            >
              <LuPaperclip className="h-3.5 w-3.5" />
              Attach a file (max 2 MB)
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
