import { useEffect, useState } from "react";
import {
  LuUser,
  LuMail,
  LuBriefcase,
  LuSun,
  LuMoon,
  LuCheck,
  LuLogOut,
  LuBell,
} from "react-icons/lu";
import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { WORKSPACE } from "../lib/constants";
import { readStore, writeStore } from "../lib/storage";
import { cn, isValidEmail } from "../lib/utils";

const labelClass =
  "mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-subtle";
const inputClass =
  "h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-[12.5px] text-ink transition-colors placeholder:text-subtle hover:border-border-strong focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15";

const NOTIFICATIONS = [
  {
    id: "reminders",
    title: "Task reminders",
    description: "Get a nudge when a task is due today or overdue.",
  },
  {
    id: "reviews",
    title: "Review requests",
    description: "Know when work lands in On Review.",
  },
  {
    id: "digest",
    title: "Weekly digest",
    description: "A Monday summary of progress across your projects.",
  },
];

const NOTIFY_KEY = "settings.notifications";

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cn(
        "focus-ring relative h-5 w-9 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-border-strong"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-soft transition-all",
          checked ? "left-[18px]" : "left-0.5"
        )}
      />
    </button>
  );
}

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "Member",
  });
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState(() => {
    const stored = readStore(NOTIFY_KEY, null);
    if (stored && typeof stored === "object") return stored;
    return { reminders: true, reviews: true, digest: false };
  });

  useEffect(() => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || "Member",
    });
  }, [user]);

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = (event) => {
    event.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError("Your name can't be empty.");
      return;
    }
    if (!isValidEmail(form.email)) {
      setError("Enter a valid email address.");
      return;
    }
    updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role.trim() || "Member",
    });
    toast.success("Your profile has been updated.", "Settings saved");
  };

  const toggleNotification = (item) => {
    const next = { ...notifications, [item.id]: !notifications[item.id] };
    setNotifications(next);
    writeStore(NOTIFY_KEY, next);
    toast.success(
      `${item.title} ${next[item.id] ? "enabled" : "disabled"}.`,
      "Notifications"
    );
  };

  return (
    <div className="min-h-full">
      <PageHeader
        eyebrow="General"
        title="Settings"
        description="Manage your profile, appearance, and the notifications you receive."
      />

      <div className="px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-4">
          <section className="rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <LuUser className="h-4 w-4 text-primary" />
                <h2 className="text-[12px] font-semibold text-ink">Profile</h2>
              </div>
              <span className="text-[10.5px] text-subtle">{WORKSPACE.plan}</span>
            </div>
            <form onSubmit={save} className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={form.name || user?.name} size="lg" />
                <div>
                  <p className="text-[13px] font-semibold text-ink">
                    {form.name || user?.name}
                  </p>
                  <p className="text-[11px] text-muted">
                    {form.role || "Member"} · {WORKSPACE.name}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    value={form.name}
                    onChange={update("name")}
                    className={inputClass}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="profile-role" className={labelClass}>
                    Role
                  </label>
                  <div className="relative">
                    <LuBriefcase className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
                    <input
                      id="profile-role"
                      value={form.role}
                      onChange={update("role")}
                      className={cn(inputClass, "pl-8")}
                      placeholder="Member"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="profile-email" className={labelClass}>
                  Email
                </label>
                <div className="relative">
                  <LuMail className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
                  <input
                    id="profile-email"
                    type="email"
                    value={form.email}
                    onChange={update("email")}
                    className={cn(inputClass, "pl-8")}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-danger/20 bg-danger-soft px-2.5 py-2 text-[11.5px] font-medium text-danger">
                  {error}
                </p>
              )}

              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  Save changes
                </Button>
              </div>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-surface">
            <div className="border-b border-border px-4 py-2.5">
              <h2 className="text-[12px] font-semibold text-ink">Appearance</h2>
            </div>
            <div className="grid gap-2 p-4 sm:grid-cols-2">
              {[
                { key: "light", label: "Light", icon: LuSun },
                { key: "dark", label: "Dark", icon: LuMoon },
              ].map((option) => {
                const Icon = option.icon;
                const active = theme === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setTheme(option.key)}
                    className={cn(
                      "focus-ring flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                      active
                        ? "border-primary/40 bg-primary-soft"
                        : "border-border bg-surface hover:bg-surface-2"
                    )}
                    aria-pressed={active}
                  >
                    <span
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-lg",
                        active
                          ? "bg-primary text-white"
                          : "bg-surface-3 text-muted"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium text-ink">
                        {option.label}
                      </span>
                      <span className="block text-[10.5px] text-subtle">
                        {option.key === "light"
                          ? "Bright and crisp"
                          : "Easy on the eyes"}
                      </span>
                    </span>
                    {active && <LuCheck className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface">
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <LuBell className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold text-ink">Notifications</h2>
            </div>
            <ul className="divide-y divide-border">
              {NOTIFICATIONS.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-medium text-ink">{item.title}</p>
                    <p className="text-[11px] text-muted">{item.description}</p>
                  </div>
                  <Toggle
                    checked={!!notifications[item.id]}
                    onChange={() => toggleNotification(item)}
                    label={item.title}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3">
            <div>
              <p className="text-[12.5px] font-medium text-ink">
                Signed in as {user?.name}
              </p>
              <p className="text-[11px] text-muted">
                Your data is stored locally in this browser.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={logout}>
              <LuLogOut className="h-3.5 w-3.5" /> Sign out
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
