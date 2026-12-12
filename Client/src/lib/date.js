const MS_DAY = 86400000;

export function parseDateStr(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function toDateInput(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayStr() {
  return toDateInput(new Date());
}

export function addDays(days, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  d.setDate(d.getDate() + days);
  return toDateInput(d);
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function daysUntil(dueStr) {
  const due = parseDateStr(dueStr);
  if (!due) return null;
  return Math.round((due.getTime() - startOfToday().getTime()) / MS_DAY);
}

export function isToday(dueStr) {
  return daysUntil(dueStr) === 0;
}

export function isOverdue(dueStr, status) {
  if (!dueStr || status === "done") return false;
  return daysUntil(dueStr) < 0;
}

export function isUpcoming(dueStr) {
  const diff = daysUntil(dueStr);
  return diff !== null && diff > 0 && diff <= 14;
}

export function formatShortDate(dueStr) {
  const d = parseDateStr(dueStr);
  if (!d) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatWeekday(dueStr) {
  const d = parseDateStr(dueStr);
  if (!d) return "";
  return d.toLocaleDateString("en-US", { weekday: "long" });
}

export function dueMeta(dueStr, status) {
  if (!dueStr) return null;
  const diff = daysUntil(dueStr);
  if (status === "done") {
    return { label: formatShortDate(dueStr), tone: "muted" };
  }
  if (diff === null) return null;
  if (diff < 0) {
    return {
      label: diff === -1 ? "Yesterday" : `Overdue ${Math.abs(diff)}d`,
      tone: "danger",
    };
  }
  if (diff === 0) return { label: "Today", tone: "warning" };
  if (diff === 1) return { label: "Tomorrow", tone: "primary" };
  if (diff <= 6) return { label: formatWeekday(dueStr), tone: "primary" };
  return { label: formatShortDate(dueStr), tone: "muted" };
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function relativeCreated(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
