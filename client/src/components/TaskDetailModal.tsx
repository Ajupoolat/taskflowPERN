import { Calendar, Hash, Loader2, Pencil, Trash2, X } from "lucide-react";
import { TASK_STATUS, type Task, type TaskStatus } from "../types/task";
import { StatusBadge } from "./StatusBadge";

interface TaskDetailModalProps {
  isOpen: boolean;
  task: Task | null;
  isLoading: boolean;
  isUpdatingStatus: boolean;
  isDeleting: boolean;
  error: string | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void>;
  onStatusChange: (id: number, status: TaskStatus) => Promise<void>;
}

const formatDateTime = (isoString: string): string =>
  new Date(isoString).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

export function TaskDetailModal({
  isOpen,
  task,
  isLoading,
  isUpdatingStatus,
  isDeleting,
  error,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskDetailModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Task Details
            </span>
            {task && !isLoading && (
              <h2 className="text-xl font-semibold text-slate-900">{task.title}</h2>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <p className="text-sm">Loading task details...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : task ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <StatusBadge status={task.status} />
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-600">
                <Hash className="h-3.5 w-3.5" />
                ID: {task.id}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Created {formatDateTime(task.createdAt)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {task.description?.trim()
                  ? task.description
                  : "No description provided for this task."}
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="detail-status"
                  className="text-xs font-medium text-slate-600"
                >
                  Quick Status:
                </label>
                <select
                  id="detail-status"
                  value={task.status}
                  disabled={isUpdatingStatus || isDeleting}
                  onChange={(e) =>
                    void onStatusChange(task.id, e.target.value as TaskStatus)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                >
                  <option value={TASK_STATUS.PENDING}>Pending</option>
                  <option value={TASK_STATUS.IN_PROGRESS}>In Progress</option>
                  <option value={TASK_STATUS.COMPLETED}>Completed</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(task.id)}
                  disabled={isDeleting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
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
        ) : null}
      </div>
    </div>
  );
}

