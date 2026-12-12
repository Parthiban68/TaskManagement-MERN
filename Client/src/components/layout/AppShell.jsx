import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { LuMenu, LuPlus } from "react-icons/lu";
import { Sidebar } from "./Sidebar";
import { Logo } from "../ui/Logo";
import { TaskModal } from "../tasks/TaskModal";
import { TaskDrawer } from "../tasks/TaskDrawer";
import { useTasks } from "../../context/TaskContext";

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false);
  const [editor, setEditor] = useState({ open: false, task: null, defaults: {} });
  const [drawerTaskId, setDrawerTaskId] = useState(null);
  const location = useLocation();
  const { tasks } = useTasks();

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname, location.search]);

  const openCreate = useCallback(
    (defaults = {}) => setEditor({ open: true, task: null, defaults }),
    []
  );
  const openEdit = useCallback(
    (task) => setEditor({ open: true, task, defaults: {} }),
    []
  );
  const closeEditor = useCallback(
    () => setEditor({ open: false, task: null, defaults: {} }),
    []
  );

  const openTask = useCallback((task) => {
    if (!task) {
      setDrawerTaskId(null);
      return;
    }
    setDrawerTaskId(typeof task === "string" ? task : task.id);
  }, []);
  const closeTask = useCallback(() => setDrawerTaskId(null), []);

  useEffect(() => {
    const onKey = (e) => {
      if (editor.open || drawerTaskId) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      const tag = el?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el?.isContentEditable
      )
        return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        openCreate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editor.open, drawerTaskId, openCreate]);

  const drawerTask = tasks.find((task) => task.id === drawerTaskId) || null;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="flex">
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-surface px-3 lg:hidden">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="focus-ring grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
              aria-label="Open menu"
            >
              <LuMenu className="h-5 w-5" />
            </button>
            <Logo size={26} withText textClassName="text-[14px]" />
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => openCreate()}
              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <LuPlus className="h-4 w-4" /> Task
            </button>
          </header>

          <main className="min-w-0 flex-1">
            <Outlet
              context={{ openCreate, openEdit, openTask, closeTask }}
            />
          </main>
        </div>
      </div>

      <TaskModal
        open={editor.open}
        task={editor.task}
        defaults={editor.defaults}
        onClose={closeEditor}
      />
      <TaskDrawer
        task={drawerTask}
        open={!!drawerTask}
        onClose={closeTask}
        onEdit={openEdit}
      />
    </div>
  );
}
