import { useState } from "react";
import { TaskRow } from "./TaskRow";
import { EmptyState } from "../ui/EmptyState";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { cn } from "../../lib/utils";
import { useTasks } from "../../context/TaskContext";
import { useToast } from "../../context/ToastContext";

export function TaskList({
  tasks,
  onEdit,
  emptyTitle,
  emptyDescription,
  emptyAction,
  className,
}) {
  const { deleteTask, toggleComplete, toggleImportant } = useTasks();
  const toast = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);

  if (!tasks.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <div className={cn("stagger space-y-2.5", className)}>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            onEdit={onEdit}
            onToggle={toggleComplete}
            onToggleImportant={toggleImportant}
            onDelete={setPendingDelete}
          />
        ))}
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteTask(pendingDelete.id);
          toast.success("The task has been removed.", "Task deleted");
        }}
        title="Delete this task?"
        message={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently removed. This can't be undone.`
            : ""
        }
        confirmLabel="Delete task"
      />
    </>
  );
}
