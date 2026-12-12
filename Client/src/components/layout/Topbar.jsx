import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LuMenu,
  LuPlus,
  LuMoon,
  LuSun,
  LuLogOut,
  LuSearch,
  LuChevronRight,
} from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { Avatar } from "../ui/Avatar";

const TITLES = {
  "/": "Overview",
  "/tasks": "All tasks",
  "/today": "Today",
  "/upcoming": "Upcoming",
  "/important": "Important",
  "/in-progress": "In progress",
  "/completed": "Completed",
};

export function Topbar({ onMenu, onNewTask }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [query, setQuery] = useState("");

  const title = TITLES[location.pathname] || "Overview";

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    navigate(`/tasks?q=${encodeURIComponent(value)}`);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onMenu}
          className="focus-ring grid h-10 w-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-ink lg:hidden"
          aria-label="Open menu"
        >
          <LuMenu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="hidden h-7 w-7 shrink-0 place-items-center rounded-lg primary-gradient text-[11px] font-bold text-white shadow-soft sm:grid">
            G
          </span>
          <p className="hidden text-[12.5px] font-medium text-subtle sm:block">
            Workspace
          </p>
          <LuChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-subtle sm:block" />
          <h2 className="truncate text-[14.5px] font-semibold leading-tight text-ink">
            {title}
          </h2>
        </div>

        <form onSubmit={submitSearch} className="relative hidden md:block">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="h-9 w-52 rounded-xl border border-border bg-surface pl-9 pr-12 text-[13px] text-ink transition-all placeholder:text-subtle hover:border-border-strong focus:w-64 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-subtle lg:block">
            ⌘K
          </kbd>
        </form>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNewTask}
            className="focus-ring inline-flex h-9 items-center gap-2 rounded-xl primary-gradient px-3 text-[13px] font-semibold text-white shadow-soft transition-all hover:shadow-lift hover:brightness-[1.04]"
            aria-label="New task"
          >
            <LuPlus className="h-4 w-4" />
            <span className="hidden sm:inline">New task</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="focus-ring grid h-9 w-9 place-items-center rounded-xl border border-border bg-surface text-muted transition-colors hover:text-ink"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <LuSun className="h-[17px] w-[17px]" />
            ) : (
              <LuMoon className="h-[17px] w-[17px]" />
            )}
          </button>

          <span className="hidden sm:inline-flex">
            <Avatar name={user?.name || "Guest"} size="sm" />
          </span>

          <button
            type="button"
            onClick={logout}
            className="focus-ring grid h-9 w-9 place-items-center rounded-xl text-muted transition-colors hover:bg-danger-soft hover:text-danger"
            aria-label="Sign out"
          >
            <LuLogOut className="h-[17px] w-[17px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
