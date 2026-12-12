import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { createSeedTasks } from "../lib/seed";
import { readStore, writeStore, STORE_KEYS } from "../lib/storage";
import { uid } from "../lib/utils";
import { daysUntil, isOverdue } from "../lib/date";
import { DEFAULT_PROJECT, PRIORITIES, STATUSES } from "../lib/constants";

const TaskContext = createContext(null);

const emptyTask = {
  notes: "",
  status: "todo",
  priority: "medium",
  important: false,
  due: null,
  tags: [],
  project: DEFAULT_PROJECT,
  assignees: [],
  milestone: "",
  subtasks: [],
  attachments: [],
  comments: [],
  activities: [],
  createdAt: null,
  completedAt: null,
};

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeTask(task = {}) {
  const activities = [...asArray(task.activities)];
  if (!activities.length && task.createdAt) {
    activities.push({
      id: `act_${task.id || "task"}_created`,
      actorName: task.assignees?.[0]?.name || "You",
      message: "created this task",
      createdAt: task.createdAt,
    });
  }
  return {
    ...emptyTask,
    ...task,
    tags: asArray(task.tags),
    assignees: asArray(task.assignees),
    subtasks: asArray(task.subtasks),
    attachments: asArray(task.attachments),
    comments: asArray(task.comments),
    activities,
    project: task.project || DEFAULT_PROJECT,
    status: STATUSES[task.status] ? task.status : "todo",
    priority: PRIORITIES[task.priority] ? task.priority : "medium",
  };
}

function nowIso() {
  return new Date().toISOString();
}

export function TaskProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const loadedFor = useRef(null);

  useEffect(() => {
    loadedFor.current = null;
    setReady(false);

    if (!user) {
      setTasks([]);
      return;
    }

    const key = STORE_KEYS.tasks(user.id);
    let stored = readStore(key, null);
    const seeded = readStore(STORE_KEYS.seeded(user.id), false);

    if (stored === null) {
      stored = seeded ? [] : createSeedTasks();
      writeStore(STORE_KEYS.seeded(user.id), true);
    }
    if (!Array.isArray(stored)) stored = [];

    setTasks(stored.map(normalizeTask));
    loadedFor.current = user.id;
    setReady(true);
  }, [user]);

  useEffect(() => {
    if (user && loadedFor.current === user.id) {
      writeStore(STORE_KEYS.tasks(user.id), tasks);
    }
  }, [tasks, user]);

  const actorName = user?.name || "You";

  const activityFor = useCallback(
    (message, actor = actorName) => ({
      id: uid("act"),
      actorName: actor,
      message,
      createdAt: nowIso(),
    }),
    [actorName]
  );

  const addTask = useCallback(
    (data) => {
      const timestamp = nowIso();
      const task = normalizeTask({
        ...emptyTask,
        id: uid("task"),
        createdAt: timestamp,
        ...data,
        activities: [
          activityFor("created this task"),
          ...asArray(data.activities),
        ],
      });
      setTasks((prev) => [task, ...prev]);
      return task;
    },
    [activityFor]
  );

  const updateTask = useCallback(
    (id, patch) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          const next = { ...task, ...patch };
          let message = "updated the task details";
          if (patch.status && patch.status !== task.status) {
            message = `moved this task to ${STATUSES[patch.status]?.label || patch.status}`;
          } else if (patch.priority && patch.priority !== task.priority) {
            message = `changed priority to ${PRIORITIES[patch.priority]?.label || patch.priority}`;
          } else if (patch.due !== undefined && patch.due !== task.due) {
            message = "updated the due date";
          } else if (patch.assignees && patch.assignees !== task.assignees) {
            message = "updated the assignees";
          }
          if (patch.status === "done" && task.status !== "done") {
            next.completedAt = nowIso();
          } else if (patch.status && patch.status !== "done") {
            next.completedAt = null;
          }
          return {
            ...next,
            activities: [activityFor(message), ...task.activities].slice(0, 40),
          };
        })
      );
    },
    [activityFor]
  );

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setStatus = useCallback(
    (id, status) => {
      updateTask(id, { status });
    },
    [updateTask]
  );

  const toggleComplete = useCallback(
    (id) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          const isDone = task.status === "done";
          const status = isDone ? "todo" : "done";
          return {
            ...task,
            status,
            completedAt: status === "done" ? nowIso() : null,
            activities: [
              activityFor(
                status === "done"
                  ? "completed this task"
                  : "reopened this task"
              ),
              ...task.activities,
            ].slice(0, 40),
          };
        })
      );
    },
    [activityFor]
  );

  const toggleImportant = useCallback((id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, important: !t.important } : t))
    );
  }, []);

  const addComment = useCallback(
    (id, body) => {
      const value = body.trim();
      if (!value) return;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                comments: [
                  ...task.comments,
                  {
                    id: uid("comment"),
                    authorId: user?.id || "guest",
                    authorName: actorName,
                    body: value,
                    createdAt: nowIso(),
                  },
                ],
                activities: [
                  activityFor("left a comment"),
                  ...task.activities,
                ].slice(0, 40),
              }
            : task
        )
      );
    },
    [activityFor, actorName, user?.id]
  );

  const addSubtask = useCallback(
    (id, title) => {
      const value = title.trim();
      if (!value) return;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                subtasks: [
                  ...task.subtasks,
                  { id: uid("subtask"), title: value, done: false },
                ],
                activities: [
                  activityFor("added a subtask"),
                  ...task.activities,
                ].slice(0, 40),
              }
            : task
        )
      );
    },
    [activityFor]
  );

  const toggleSubtask = useCallback(
    (id, subtaskId) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                subtasks: task.subtasks.map((subtask) =>
                  subtask.id === subtaskId
                    ? { ...subtask, done: !subtask.done }
                    : subtask
                ),
              }
            : task
        )
      );
    },
    []
  );

  const addAttachments = useCallback(
    (id, attachments) => {
      if (!attachments.length) return;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                attachments: [...task.attachments, ...attachments],
                activities: [
                  activityFor("added an attachment"),
                  ...task.activities,
                ].slice(0, 40),
              }
            : task
        )
      );
    },
    [activityFor]
  );

  const removeAttachment = useCallback((id, attachmentId) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              attachments: task.attachments.filter(
                (attachment) => attachment.id !== attachmentId
              ),
            }
          : task
      )
    );
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => t.status !== "done"));
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "done").length;
    const doing = tasks.filter((t) => t.status === "doing").length;
    const review = tasks.filter((t) => t.status === "review").length;
    const todo = tasks.filter((t) => t.status === "todo").length;
    const important = tasks.filter(
      (t) => t.important && t.status !== "done"
    ).length;
    const overdue = tasks.filter((t) => isOverdue(t.due, t.status)).length;
    const today = tasks.filter(
      (t) => t.status !== "done" && daysUntil(t.due) === 0
    ).length;
    const upcoming = tasks.filter((t) => {
      if (t.status === "done") return false;
      const d = daysUntil(t.due);
      return d !== null && d > 0 && d <= 14;
    }).length;
    const completion = total ? Math.round((done / total) * 100) : 0;
    return {
      total,
      done,
      doing,
      review,
      todo,
      important,
      overdue,
      today,
      upcoming,
      completion,
    };
  }, [tasks]);

  const value = useMemo(
    () => ({
      tasks,
      ready,
      stats,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      toggleImportant,
      setStatus,
      addComment,
      addSubtask,
      toggleSubtask,
      addAttachments,
      removeAttachment,
      clearCompleted,
    }),
    [
      tasks,
      ready,
      stats,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      toggleImportant,
      setStatus,
      addComment,
      addSubtask,
      toggleSubtask,
      addAttachments,
      removeAttachment,
      clearCompleted,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within TaskProvider");
  return ctx;
}
