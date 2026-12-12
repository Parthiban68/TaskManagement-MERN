export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function uid(prefix = "t") {
  const rand =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}

export function firstError(errors) {
  return errors ? Object.values(errors)[0] : null;
}

export function isValidEmail(email = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const LABEL_STYLES = [
  { chip: "bg-primary-soft text-primary", dot: "bg-primary" },
  { chip: "bg-accent-soft text-accent", dot: "bg-accent" },
  { chip: "bg-success-soft text-success", dot: "bg-success" },
  { chip: "bg-violet-soft text-violet", dot: "bg-violet" },
  { chip: "bg-sky-soft text-sky", dot: "bg-sky" },
  { chip: "bg-danger-soft text-danger", dot: "bg-danger" },
];

export function labelTone(label = "") {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  }
  return LABEL_STYLES[hash % LABEL_STYLES.length];
}

export function formatBytes(bytes = 0) {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function taskProgress(task) {
  const subtasks = Array.isArray(task?.subtasks) ? task.subtasks : [];
  const total = subtasks.length;
  const done = subtasks.filter((subtask) => subtask.done).length;
  return {
    total,
    done,
    percent: total ? Math.round((done / total) * 100) : 0,
  };
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
