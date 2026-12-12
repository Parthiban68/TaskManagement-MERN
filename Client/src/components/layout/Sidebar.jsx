import { useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import {
  LuHome,
  LuInbox,
  LuCalendarDays,
  LuZap,
  LuUsers,
  LuChevronDown,
  LuPlus,
  LuSettings,
  LuHelpCircle,
  LuLogOut,
  LuX,
  LuMessageSquarePlus,
  LuCheck,
  LuSun,
  LuMoon,
} from "react-icons/lu";
import { Logo } from "../ui/Logo";
import { Avatar } from "../ui/Avatar";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import {
  BRAND,
  DEFAULT_PROJECT,
  DM_CONTACTS,
  PROJECTS,
  WORKSPACE,
} from "../../lib/constants";
import { cn } from "../../lib/utils";

const GENERAL_NAV = [
  { to: "/", label: "Home", icon: LuHome, end: true },
  { to: "/inbox", label: "Inbox", icon: LuInbox },
  { to: "/?view=calendar", label: "Calendar", icon: LuCalendarDays, calendar: true },
  { to: "/automation", label: "Automation", icon: LuZap },
  { to: "/team", label: "Team Settings", icon: LuUsers },
];

function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const toast = useToast();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="focus-ring flex w-full items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-left transition-colors hover:border-border-strong"
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary-soft text-[11px] font-bold text-primary">
          GS
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-semibold text-ink">
            {WORKSPACE.name}
          </span>
          <span className="block truncate text-[10px] text-subtle">
            {WORKSPACE.plan}
          </span>
        </span>
        <LuChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-subtle transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 top-[calc(100%+6px)] z-40 animate-dropdown-in rounded-xl border border-border bg-surface p-1.5 shadow-pop">
            <div className="flex items-center gap-2 rounded-lg bg-surface-3 px-2.5 py-2">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-primary text-[10px] font-bold text-white">
                GS
              </span>
              <span className="flex-1 text-[12px] font-medium text-ink">
                {WORKSPACE.name}
              </span>
              <LuCheck className="h-3.5 w-3.5 text-primary" />
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toast.info(
                  "Additional workspaces are not available in this demo.",
                  "Workspaces"
                );
              }}
              className="mt-1 w-full rounded-lg px-2.5 py-2 text-left text-[12px] text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              Personal workspace
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toast.info("Invite links are not available in this demo.", "Invite");
              }}
              className="w-full rounded-lg px-2.5 py-2 text-left text-[12px] text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              Invite teammates
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function SidebarBody({ onClose }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeProjectId = searchParams.get("project");
  const isCalendarView =
    location.pathname === "/" && searchParams.get("view") === "calendar";
  const calendarHref = `/?project=${activeProjectId || DEFAULT_PROJECT}&view=calendar`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 pt-4">
        <Link to="/" onClick={onClose} className="focus-ring rounded-lg">
          <Logo size={30} withText textClassName="text-[15px]" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink lg:hidden"
          aria-label="Close menu"
        >
          <LuX className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pt-3">
        <WorkspaceSwitcher />
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-4">
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-subtle">
          General
        </p>
        <nav className="space-y-0.5">
          {GENERAL_NAV.map((item) => {
            const Icon = item.icon;
            const isCalendarActive = item.calendar && isCalendarView;
            const isHomeActive =
              item.to === "/" &&
              !item.calendar &&
              location.pathname === "/" &&
              !isCalendarView &&
              !activeProjectId;

            return item.calendar ? (
              <Link
                key={item.label}
                to={calendarHref}
                onClick={onClose}
                className={cn(
                  "focus-ring flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors",
                  isCalendarActive
                    ? "bg-primary-soft text-primary"
                    : "text-muted hover:bg-surface-3 hover:text-ink"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isCalendarActive ? "text-primary" : "text-subtle"
                  )}
                />
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "focus-ring flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors",
                    (isActive && item.to !== "/") || isHomeActive
                      ? "bg-primary-soft text-primary"
                      : "text-muted hover:bg-surface-3 hover:text-ink"
                  )
                }
              >
                {({ isActive }) => {
                  const active = (isActive && item.to !== "/") || isHomeActive;
                  return (
                    <>
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-primary" : "text-subtle"
                        )}
                      />
                      {item.label}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-5 flex items-center justify-between px-2.5 pb-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-subtle">
            Projects
          </p>
          <button
            type="button"
            onClick={() =>
              toast.info(
                "Project creation is not available in this workspace.",
                "New project"
              )
            }
            className="focus-ring grid h-5 w-5 place-items-center rounded text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            aria-label="Add project"
            title="Add project"
          >
            <LuPlus className="h-3.5 w-3.5" />
          </button>
        </div>
        <nav className="space-y-0.5">
          {PROJECTS.map((project) => {
            const active =
              location.pathname === "/" && project.id === activeProjectId;
            return (
              <Link
                key={project.id}
                to={`/?project=${project.id}`}
                onClick={onClose}
                className={cn(
                  "focus-ring flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted hover:bg-surface-3 hover:text-ink"
                )}
              >
                <span className={cn("h-2 w-2 shrink-0 rounded-full", project.color)} />
                <span className="truncate">{project.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-5 flex items-center justify-between px-2.5 pb-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-subtle">
            Direct messages
          </p>
          <button
            type="button"
            onClick={() =>
              toast.info(
                "Direct messages are not available in this demo workspace.",
                "New message"
              )
            }
            className="focus-ring grid h-5 w-5 place-items-center rounded text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            aria-label="New message"
            title="New message"
          >
            <LuMessageSquarePlus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="space-y-0.5">
          {DM_CONTACTS.map((contact) => (
            <button
              key={contact.id}
              type="button"
              onClick={() =>
                toast.info(
                  `Direct messages with ${contact.name} are not available in this demo.`,
                  "Direct messages"
                )
              }
              className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[6px] text-left text-[12.5px] font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <span className="relative">
                <Avatar name={contact.name} size="xs" className="ring-0" />
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-surface-2",
                    contact.online ? "bg-success" : "bg-subtle"
                  )}
                />
              </span>
              <span className="truncate">{contact.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border px-2 py-2">
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            cn(
              "focus-ring flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors",
              isActive
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-surface-3 hover:text-ink"
            )
          }
        >
          <LuSettings className="h-4 w-4 shrink-0 text-subtle" />
          Settings
        </NavLink>
        <NavLink
          to="/help"
          onClick={onClose}
          className={({ isActive }) =>
            cn(
              "focus-ring flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors",
              isActive
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-surface-3 hover:text-ink"
            )
          }
        >
          <LuHelpCircle className="h-4 w-4 shrink-0 text-subtle" />
          Help Center
        </NavLink>
      </div>

      <div className="flex items-center gap-2 border-t border-border px-2.5 py-2.5">
        <Avatar name={user?.name || "Guest"} size="sm" className="ring-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold text-ink">
            {user?.name || "Guest"}
          </p>
          <p className="truncate text-[10px] text-subtle">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="focus-ring grid h-7 w-7 place-items-center rounded-md text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          {theme === "dark" ? (
            <LuSun className="h-3.5 w-3.5" />
          ) : (
            <LuMoon className="h-3.5 w-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={logout}
          className="focus-ring grid h-7 w-7 place-items-center rounded-md text-subtle transition-colors hover:bg-danger-soft hover:text-danger"
          aria-label="Sign out"
          title={`Sign out of ${BRAND.name}`}
        >
          <LuLogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ open, onClose }) {
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[220px] shrink-0 border-r border-border bg-surface-2 lg:block">
        <SidebarBody onClose={onClose} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-ink/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-[260px] border-r border-border bg-surface-2 shadow-pop animate-slide-in">
            <SidebarBody onClose={onClose} />
          </div>
        </div>
      )}
    </>
  );
}
