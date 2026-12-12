export const BRAND = {
  name: "Grove",
  tagline: "Project workspace",
  description:
    "A clean, focused workspace for projects, tasks, and the team momentum that moves them forward.",
  demoEmail: "parthi@grove.app",
};

export const DEMO_USER = {
  id: "demo-user",
  name: "Parthiban M",
  email: "parthi@grove.app",
  role: "Member",
};

export const WORKSPACE = {
  name: "Grove Studio",
  plan: "Team plan",
};

export const PROJECTS = [
  {
    id: "product-launch",
    name: "Product Launch 2026",
    description: "Monitor all of your tasks here.",
    color: "bg-primary",
    icon: "rocket",
  },
  {
    id: "website-redesign",
    name: "Website Redesign",
    description: "Refresh the marketing site from the ground up.",
    color: "bg-violet",
    icon: "layout",
  },
  {
    id: "mobile-app",
    name: "Mobile App",
    description: "Ship the companion mobile experience.",
    color: "bg-success",
    icon: "phone",
  },
  {
    id: "marketing",
    name: "Marketing Campaign",
    description: "Plan and run the next launch campaign.",
    color: "bg-accent",
    icon: "megaphone",
  },
];

export const DEFAULT_PROJECT = PROJECTS[0].id;

export function getProject(projectId) {
  return PROJECTS.find((p) => p.id === projectId) || PROJECTS[0];
}

export const MEMBERS = [
  { id: "m-alex", name: "Alex Morgan", role: "Product Designer", online: true },
  { id: "m-maya", name: "Maya Chen", role: "Frontend Engineer", online: true },
  { id: "m-jordan", name: "Jordan Patel", role: "Product Manager", online: false },
  { id: "m-priya", name: "Priya Nair", role: "Marketing Lead", online: true },
  { id: "m-sam", name: "Sam Rivera", role: "Backend Engineer", online: false },
];

export const DM_CONTACTS = MEMBERS.slice(0, 4);

export const VIEW_META = {
  all: {
    eyebrow: "Tasks",
    title: "All tasks",
    description:
      "Every task in your workspace, ready to be sorted, filtered, or resumed.",
  },
  today: {
    eyebrow: "Focus",
    title: "Today",
    description:
      "What deserves your attention right now — due today or already underway.",
  },
  upcoming: {
    eyebrow: "Plan ahead",
    title: "Upcoming",
    description:
      "A forward look at the next two weeks so nothing catches you off guard.",
  },
  important: {
    eyebrow: "Priority",
    title: "Important",
    description: "The tasks you've starred — the ones that matter most right now.",
  },
  doing: {
    eyebrow: "In motion",
    title: "In progress",
    description: "Everything currently underway. Keep the momentum going.",
  },
  done: {
    eyebrow: "Archive",
    title: "Completed",
    description: "A quiet record of everything you've finished. Well done.",
  },
};

export const STATUSES = {
  todo: {
    value: "todo",
    label: "To Do",
    dot: "bg-sky",
    soft: "bg-sky-soft",
    text: "text-sky",
    border: "border-sky/25",
    bar: "bg-sky",
  },
  doing: {
    value: "doing",
    label: "On Process",
    dot: "bg-warning",
    soft: "bg-warning-soft",
    text: "text-warning",
    border: "border-warning/25",
    bar: "bg-warning",
  },
  review: {
    value: "review",
    label: "On Review",
    dot: "bg-violet",
    soft: "bg-violet-soft",
    text: "text-violet",
    border: "border-violet/25",
    bar: "bg-violet",
  },
  done: {
    value: "done",
    label: "Completed",
    dot: "bg-success",
    soft: "bg-success-soft",
    text: "text-success",
    border: "border-success/25",
    bar: "bg-success",
  },
};

export const STATUS_ORDER = ["todo", "doing", "review", "done"];

export const PRIORITIES = {
  low: {
    value: "low",
    label: "Low",
    rank: 1,
    text: "text-sky",
    dot: "bg-sky",
    soft: "bg-sky-soft",
    border: "border-sky/25",
  },
  medium: {
    value: "medium",
    label: "Medium",
    rank: 2,
    text: "text-accent",
    dot: "bg-accent",
    soft: "bg-accent-soft",
    border: "border-accent/25",
  },
  high: {
    value: "high",
    label: "High",
    rank: 3,
    text: "text-danger",
    dot: "bg-danger",
    soft: "bg-danger-soft",
    border: "border-danger/25",
  },
  urgent: {
    value: "urgent",
    label: "Urgent",
    rank: 4,
    text: "text-danger",
    dot: "bg-danger",
    soft: "bg-danger-soft",
    border: "border-danger/30",
  },
};

export const PRIORITY_ORDER = ["low", "medium", "high", "urgent"];

export const SORT_OPTIONS = [
  { value: "due", label: "Due date" },
  { value: "priority", label: "Priority" },
  { value: "created", label: "Newest" },
  { value: "title", label: "A–Z" },
];

export const VIEW_TABS = [
  { key: "kanban", label: "Kanban" },
  { key: "list", label: "List" },
  { key: "calendar", label: "Calendar" },
];
