import { useState } from "react";
import { LuArrowRight, LuPlus } from "react-icons/lu";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

export function QuickAdd({
  placeholder = "Quick add a task — press Enter to save…",
  autoFocus = false,
}) {
  const { addTask } = useTasks();
  const toast = useToast();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    const title = value.trim();
    if (!title) return;
    setBusy(true);
    addTask({ title, status: "todo", priority: "medium" });
    setValue("");
    setBusy(false);
    toast.success("Added to your tasks.", "Task created");
  };

  return (
    <form
      onSubmit={submit}
      className="relative rounded-2xl border border-border bg-surface p-1.5 shadow-soft"
    >
      <LuPlus className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-subtle" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="h-10 w-full rounded-xl bg-transparent pl-8 pr-28 text-[13.5px] text-ink placeholder:text-subtle focus:outline-none"
        aria-label="Quick add a task"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-2">
        <span className="hidden text-[10px] font-medium text-subtle sm:inline">
          Enter
        </span>
        <button
          type="submit"
          disabled={!value.trim() || busy}
          className="focus-ring inline-flex h-8 items-center gap-1 rounded-lg primary-gradient px-3 text-[12.5px] font-semibold text-white transition-all hover:shadow-soft hover:brightness-[1.04] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Add <LuArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </form>
  );
}
