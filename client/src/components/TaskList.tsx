import { Calendar, ClipboardList, Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import type { Task } from "../types/task";
import { StatusBadge } from "./StatusBadge";

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  deletingId: number | null;
  onSelectTask: (id: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: number) => Promise<void>;
}

const formatDate = (isoString: string): string =>
  new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function TaskList({
  tasks,
  isLoading,
  deletingId,
  onSelectTask,
  onEditTask,
  onDeleteTask,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-slate-500 shadow-xs">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mb-3 rounded-full bg-indigo-50 p-3 text-indigo-600">
          <ClipboardList className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No tasks found</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Click <span className="font-medium text-slate-700">+ Add Task</span> to create
          your first task in PostgreSQL.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {tasks.map((task) => {
        const isDeleting = deletingId === task.id;

        return (
          <div
            key={task.id}
            onClick={() => onSelectTask(task.id)}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md sm:p-5"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={task.status} />
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(task.createdAt)}
                  </span>
                </div>

                <h3 className="truncate text-base font-semibold text-slate-900 transition group-hover:text-indigo-600">
                  {task.title}
                </h3>

                {task.description && (
                  <p className="line-clamp-2 text-sm text-slate-500">
                    {task.description}
                  </p>
                )}
              </div>

              <div
                className="flex shrink-0 items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onSelectTask(task.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  title="View details"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => onEditTask(task)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  title="Edit task"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void onDeleteTask(task.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  title="Delete task"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

