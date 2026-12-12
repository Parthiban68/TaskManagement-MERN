import { PRIORITIES } from "./constants";
import { daysUntil } from "./date";

export function taskMatchesView(task, view) {
  const diff = daysUntil(task.due);
  switch (view) {
    case "all":
      return true;
    case "today":
      return task.status !== "done" && diff === 0;
    case "upcoming":
      return task.status !== "done" && diff !== null && diff > 0 && diff <= 14;
    case "important":
      return task.important && task.status !== "done";
    case "doing":
      return task.status === "doing";
    case "review":
      return task.status === "review";
    case "done":
      return task.status === "done";
    default:
      return true;
  }
}

export function filterTasks(
  tasks,
  {
    view = "all",
    query = "",
    priority = "all",
    status = "all",
    project = "all",
  } = {}
) {
  const q = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (!taskMatchesView(task, view)) return false;
    if (project !== "all" && task.project !== project) return false;
    if (priority !== "all" && task.priority !== priority) return false;
    if (status !== "all" && task.status !== status) return false;
    if (q) {
      const haystack = [
        task.title,
        task.notes,
        task.milestone,
        ...(task.tags || []),
        ...(task.assignees || []).map((person) => person.name),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function rank(task) {
  return PRIORITIES[task.priority]?.rank ?? 2;
}

export function sortTasks(tasks, sort = "due") {
  const copy = [...tasks];
  switch (sort) {
    case "priority":
      return copy.sort((a, b) => rank(a) - rank(b));
    case "created":
      return copy.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "due":
    default:
      return copy.sort((a, b) => {
        const ad = a.due ? daysUntil(a.due) : Infinity;
        const bd = b.due ? daysUntil(b.due) : Infinity;
        if (ad === bd) return rank(a) - rank(b);
        return ad - bd;
      });
  }
}

export function nextUpcoming(tasks, limit = 3) {
  return sortTasks(
    tasks.filter((t) => t.status !== "done" && daysUntil(t.due) > 0),
    "due"
  ).slice(0, limit);
}
