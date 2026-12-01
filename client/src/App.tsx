import { CheckCircle2, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTaskById,
  fetchTasks,
  updateTask,
} from "./api/task.api";
import { TaskDetailModal } from "./components/TaskDetailModal";
import { TaskFormModal } from "./components/TaskFormModal";
import { TaskList } from "./components/TaskList";
import { getApiErrorMessage } from "./lib/axios";
import type { TaskFormValues } from "./schemas/task.schema";
import { TASK_STATUS, type Task, type TaskStatus } from "./types/task";

type FilterStatus = "ALL" | TaskStatus;

const FILTER_TABS: Array<{ label: string; value: FilterStatus }> = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: TASK_STATUS.PENDING },
  { label: "In Progress", value: TASK_STATUS.IN_PROGRESS },
  { label: "Completed", value: TASK_STATUS.COMPLETED },
];

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadTasks = useCallback(async (filter: FilterStatus) => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const data = await fetchTasks(filter === "ALL" ? undefined : filter);
      setTasks(data);
    } catch (error) {
      setListError(getApiErrorMessage(error));
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchInitialTasks = async () => {
      try {
        const data = await fetchTasks(
          statusFilter === "ALL" ? undefined : statusFilter,
        );
        if (!cancelled) {
          setTasks(data);
          setListError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setListError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingList(false);
        }
      }
    };

    void fetchInitialTasks();

    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const handleFilterChange = (nextFilter: FilterStatus) => {
    if (nextFilter === statusFilter) return;
    setIsLoadingList(true);
    setListError(null);
    setStatusFilter(nextFilter);
  };

  const counts = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((t) => t.status === TASK_STATUS.PENDING).length,
      inProgress: tasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length,
      completed: tasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length,
    }),
    [tasks],
  );

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setIsDetailOpen(false);
    setEditingTask(task);
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isSubmittingForm) return;
    setIsFormOpen(false);
    setEditingTask(null);
    setFormError(null);
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    setIsSubmittingForm(true);
    setFormError(null);

    const payload = {
      title: values.title,
      description: values.description ? values.description : null,
      status: values.status,
    };

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        await createTask(payload);
      }
      setIsFormOpen(false);
      setEditingTask(null);
      await loadTasks(statusFilter);
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleSelectTask = async (id: number) => {
    setIsDetailOpen(true);
    setIsLoadingDetail(true);
    setDetailError(null);
    setSelectedTask(null);

    try {
      const task = await fetchTaskById(id);
      setSelectedTask(task);
    } catch (error) {
      setDetailError(getApiErrorMessage(error));
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleQuickStatusChange = async (id: number, status: TaskStatus) => {
    setIsUpdatingStatus(true);
    setDetailError(null);

    try {
      const updated = await updateTask(id, { status });
      setSelectedTask(updated);
      await loadTasks(statusFilter);
    } catch (error) {
      setDetailError(getApiErrorMessage(error));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteTask = async (id: number) => {
    setDeletingId(id);
    setListError(null);

    try {
      await deleteTask(id);
      if (selectedTask?.id === id) {
        setIsDetailOpen(false);
        setSelectedTask(null);
      }
      await loadTasks(statusFilter);
    } catch (error) {
      const message = getApiErrorMessage(error);
      if (isDetailOpen) {
        setDetailError(message);
      } else {
        setListError(message);
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                TaskFlow
              </h1>
             
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Showing</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{counts.total}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-amber-600">Pending</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{counts.pending}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-blue-600">In Progress</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {counts.inProgress}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-emerald-600">Completed</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {counts.completed}
            </p>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-200/70 p-1">
            {FILTER_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => handleFilterChange(tab.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void loadTasks(statusFilter)}
            disabled={isLoadingList}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoadingList ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </section>

        {listError && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{listError}</span>
            <button
              type="button"
              onClick={() => void loadTasks(statusFilter)}
              className="shrink-0 rounded-lg bg-red-100 px-3 py-1 text-xs font-medium text-red-800 hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        <TaskList
          tasks={tasks}
          isLoading={isLoadingList}
          deletingId={deletingId}
          onSelectTask={(id) => void handleSelectTask(id)}
          onEditTask={handleOpenEdit}
          onDeleteTask={handleDeleteTask}
        />
      </main>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        isSubmitting={isSubmittingForm}
        apiError={formError}
        onClose={handleCloseForm}
        onSubmitForm={handleFormSubmit}
      />

      <TaskDetailModal
        isOpen={isDetailOpen}
        task={selectedTask}
        isLoading={isLoadingDetail}
        isUpdatingStatus={isUpdatingStatus}
        isDeleting={selectedTask ? deletingId === selectedTask.id : false}
        error={detailError}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteTask}
        onStatusChange={handleQuickStatusChange}
      />
    </div>
  );
}

export default App;
