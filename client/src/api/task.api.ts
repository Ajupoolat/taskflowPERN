import { apiClient } from "../lib/axios";
import type {
  ApiSuccessResponse,
  CreateTaskPayload,
  Task,
  TaskStatus,
  UpdateTaskPayload,
} from "../types/task";

export const fetchTasks = async (status?: TaskStatus): Promise<Task[]> => {
  const response = await apiClient.get<ApiSuccessResponse<Task[]>>("/tasks", {
    params: status ? { status } : undefined,
  });
  return response.data.data;
};

export const fetchTaskById = async (id: number): Promise<Task> => {
  const response = await apiClient.get<ApiSuccessResponse<Task>>(`/tasks/${id}`);
  return response.data.data;
};

export const createTask = async (payload: CreateTaskPayload): Promise<Task> => {
  const response = await apiClient.post<ApiSuccessResponse<Task>>("/tasks", payload);
  return response.data.data;
};

export const updateTask = async (
  id: number,
  payload: UpdateTaskPayload,
): Promise<Task> => {
  const response = await apiClient.patch<ApiSuccessResponse<Task>>(
    `/tasks/${id}`,
    payload,
  );
  return response.data.data;
};

export const deleteTask = async (id: number): Promise<Task> => {
  const response = await apiClient.delete<ApiSuccessResponse<Task>>(`/tasks/${id}`);
  return response.data.data;
};

