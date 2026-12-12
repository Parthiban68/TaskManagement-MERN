import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { LuCheck, LuInfo, LuX, LuAlertTriangle } from "react-icons/lu";
import { cn, uid } from "../lib/utils";

const ToastContext = createContext(null);

const VARIANTS = {
  success: {
    icon: LuCheck,
    accent: "text-success",
    ring: "ring-success/20",
    chip: "bg-success-soft text-success",
  },
  error: {
    icon: LuAlertTriangle,
    accent: "text-danger",
    ring: "ring-danger/20",
    chip: "bg-danger-soft text-danger",
  },
  info: {
    icon: LuInfo,
    accent: "text-primary",
    ring: "ring-primary/20",
    chip: "bg-primary-soft text-primary",
  },
};

function Toast({ toast, onDismiss }) {
  const variant = VARIANTS[toast.type] || VARIANTS.success;
  const Icon = variant.icon;
  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-lift ring-1",
        "animate-toast-in sm:w-[360px]",
        variant.ring
      )}
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl",
          variant.chip
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        {toast.title ? (
          <p className="text-sm font-semibold text-ink">{toast.title}</p>
        ) : null}
        <p
          className={cn(
            "text-sm text-ink-soft",
            toast.title ? "mt-0.5 text-muted" : "font-medium text-ink"
          )}
        >
          {toast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="focus-ring -mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-subtle transition-colors hover:bg-surface-3 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <LuX className="h-4 w-4" />
      </button>
    </div>
  );
}

function Toaster({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-center gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, type = "success", title) => {
      const id = uid("toast");
      setToasts((list) => [...list, { id, message, type, title }]);
      window.setTimeout(() => dismiss(id), 4200);
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      push,
      success: (message, title) => push(message, "success", title),
      error: (message, title) => push(message, "error", title),
      info: (message, title) => push(message, "info", title),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
