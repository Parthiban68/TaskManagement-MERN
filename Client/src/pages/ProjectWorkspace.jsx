import { useMemo, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import {
  LuRocket,
  LuLayoutTemplate,
  LuSmartphone,
  LuMegaphone,
  LuFolderKanban,
  LuStar,
  LuShare2,
  LuBell,
  LuPlus,
  LuUserPlus,
  LuChevronRight,
} from "react-icons/lu";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { KanbanBoard } from "../components/tasks/KanbanBoard";
import { TaskListView } from "../components/tasks/TaskListView";
import { CalendarView } from "../components/tasks/CalendarView";
import { useTasks } from "../context/TaskContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  DEFAULT_PROJECT,
  MEMBERS,
  VIEW_TABS,
  getProject,
} from "../lib/constants";
import { isOverdue } from "../lib/date";
import { readStore, writeStore, STORE_KEYS } from "../lib/storage";
import { cn } from "../lib/utils";

const PROJECT_ICONS = {
  "product-launch": LuRocket,
  "website-redesign": LuLayoutTemplate,
  "mobile-app": LuSmartphone,
  marketing: LuMegaphone,
};

function WorkspaceSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((column) => (
        <div
          key={column}
          className="rounded-xl border border-border bg-surface p-2.5"
        >
          <div className="mb-3 h-6 w-28 animate-pulse rounded bg-surface-3" />
          <div className="space-y-2">
            {[0, 1].map((card) => (
              <div
                key={card}
                className="h-28 animate-pulse rounded-lg bg-surface-2"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function AvatarStack({ people }) {
  if (!people.length) return null;
  return (
    <div className="flex items-center -space-x-2">
      {people.slice(0, 4).map((person) => (
        <Avatar
          key={person.id || person.name}
          name={person.name}
          size="sm"
          className="h-7 w-7 text-[9px] ring-2 ring-surface"
        />
      ))}
      {people.length > 4 && (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-3 text-[9px] font-semibold text-muted ring-2 ring-surface">
          +{people.length - 4}
        </span>
      )}
    </div>
  );
}

export default function ProjectWorkspace() {
  const { ready, tasks } = useTasks();
  const { openCreate, openEdit, openTask } = useOutletContext();
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [favorites, setFavorites] = useState(() => {
    const stored = readStore(STORE_KEYS.favorites, []);
    return Array.isArray(stored) ? stored : [];
  });

  const project = getProject(searchParams.get("project") || DEFAULT_PROJECT);
  const projectId = project.id;
  const requestedView = searchParams.get("view");
  const view = VIEW_TABS.some((tab) => tab.key === requestedView)
    ? requestedView
    : "kanban";

  const projectTasks = useMemo(
    () => tasks.filter((task) => task.project === projectId),
    [tasks, projectId]
  );

  const projectMembers = useMemo(() => {
    const map = new Map();
    projectTasks.forEach((task) => {
      (task.assignees || []).forEach((person) => {
        if (!map.has(person.id)) map.set(person.id, person);
      });
    });
    if (map.size === 0) {
      MEMBERS.slice(0, 4).forEach((person) => map.set(person.id, person));
    }
    return Array.from(map.values());
  }, [projectTasks]);

  const overdue = projectTasks.filter((task) =>
    isOverdue(task.due, task.status)
  ).length;
  const inReview = projectTasks.filter((task) => task.status === "review").length;
  const favorite = favorites.includes(projectId);
  const ProjectIcon = PROJECT_ICONS[projectId] || LuFolderKanban;

  const setView = (key) => {
    const next = new URLSearchParams(searchParams);
    next.set("project", projectId);
    next.set("view", key);
    setSearchParams(next, { replace: true });
  };

  const toggleFavorite = () => {
    const next = favorite
      ? favorites.filter((id) => id !== projectId)
      : [...favorites, projectId];
    setFavorites(next);
    writeStore(STORE_KEYS.favorites, next);
    toast.success(
      favorite ? "Removed from favorites." : "Added to favorites.",
      project.name
    );
  };

  const copyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Project link copied to your clipboard.", "Link copied");
    } catch {
      toast.info("Copy this page's URL to share the project.", "Share project");
    }
  };

  const invite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Invite link copied. Share it with your team.", "Invite teammates");
    } catch {
      toast.info("Share this project URL with your teammates.", "Invite teammates");
    }
  };

  const create = (defaults) =>
    openCreate({ project: projectId, ...defaults });

  const createInStatus = (status) => create({ status });
  const createOnDate = (due) => create({ due, status: "todo" });

  return (
    <div className="min-h-full">
      <div className="border-b border-border bg-surface">
        <div className="px-4 pt-4 sm:px-6">
          <nav className="flex items-center gap-1 text-[11px] font-medium text-subtle">
            <Link to="/" className="rounded transition-colors hover:text-ink focus-ring">
              Workspace
            </Link>
            <LuChevronRight className="h-3 w-3" />
            <Link
              to={`/?project=${projectId}`}
              className="rounded transition-colors hover:text-ink focus-ring"
            >
              Projects
            </Link>
            <LuChevronRight className="h-3 w-3" />
            <span className="truncate text-muted">{project.name}</span>
          </nav>

          <div className="mt-3 flex flex-col gap-3 pb-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-surface-2 text-primary">
                <ProjectIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-[20px] font-semibold leading-tight text-ink sm:text-[22px]">
                  {project.name}
                </h1>
                <p className="mt-0.5 max-w-lg text-[12.5px] text-muted">
                  {project.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-2">
                <AvatarStack people={projectMembers} />
                <button
                  type="button"
                  onClick={invite}
                  className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2 text-[11.5px] font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                >
                  <LuUserPlus className="h-3.5 w-3.5" />
                  Invite
                </button>
              </div>

              <button
                type="button"
                onClick={toggleFavorite}
                className={cn(
                  "focus-ring grid h-8 w-8 place-items-center rounded-lg border transition-colors",
                  favorite
                    ? "border-accent/30 bg-accent-soft text-accent"
                    : "border-border text-muted hover:bg-surface-3 hover:text-ink"
                )}
                aria-pressed={favorite}
                aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
                title="Favorite"
              >
                <LuStar className={cn("h-4 w-4", favorite && "fill-accent")} />
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                aria-label="Share project"
                title="Share"
              >
                <LuShare2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    overdue || inReview
                      ? `${overdue} overdue · ${inReview} awaiting review`
                      : "You're all caught up on this project.",
                    "Notifications"
                  )
                }
                className="focus-ring relative grid h-8 w-8 place-items-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                aria-label="Notifications"
                title="Notifications"
              >
                <LuBell className="h-4 w-4" />
                {(overdue > 0 || inReview > 0) && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger ring-2 ring-surface" />
                )}
              </button>

              <Button size="sm" onClick={() => create()} className="h-8">
                <LuPlus className="h-3.5 w-3.5" /> Create task
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto">
            {VIEW_TABS.map((tab) => {
              const active = view === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setView(tab.key)}
                  aria-pressed={active}
                  className={cn(
                    "focus-ring relative whitespace-nowrap border-b-2 px-0.5 pb-2.5 pt-0.5 text-[12.5px] font-medium transition-colors",
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6">
        {!ready ? (
          <WorkspaceSkeleton />
        ) : view === "kanban" ? (
          <KanbanBoard
            tasks={projectTasks}
            onOpen={openTask}
            onEdit={openEdit}
            onCreate={createInStatus}
          />
        ) : view === "list" ? (
          <TaskListView
            tasks={projectTasks}
            onOpen={openTask}
            onCreate={() => create()}
          />
        ) : (
          <CalendarView
            tasks={projectTasks}
            onOpen={openTask}
            onCreate={createOnDate}
          />
        )}

        <p className="mt-3 px-1 text-[10.5px] text-subtle">
          Signed in as {user?.name || "Guest"} · Press{" "}
          <kbd className="rounded border border-border bg-surface px-1 py-0.5 text-[10px]">
            N
          </kbd>{" "}
          to create a task.
        </p>
      </div>
    </div>
  );
}
